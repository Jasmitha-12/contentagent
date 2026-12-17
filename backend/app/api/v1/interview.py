"""Milestone 2 — Voice Interview REST + Authenticated Gemini Live WebSocket endpoints."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import UUID

import jwt
from fastapi import APIRouter, Depends, HTTPException, Query, WebSocket, WebSocketDisconnect, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import AsyncSessionLocal, get_db
from app.core.deps import TenantContext, get_tenant_context
from app.core.security import decode_token
from app.models.creator import CreatorProfile, PersonaVersion
from app.models.identity import User, Workspace, WorkspaceMember
from app.models.interview import InterviewSession, InterviewTurn
from app.schemas.interview import (
    InterviewCompleteRequest,
    InterviewCompleteResponse,
    InterviewConfigResponse,
    InterviewCreateRequest,
    InterviewDetailsUpdateRequest,
    InterviewSessionDetailOut,
    InterviewSessionOut,
    InterviewTurnCreateRequest,
    InterviewTurnOut,
    TypedCreatorDetails,
)
from app.schemas.persona import ActivePersonaResponse, PersonaVersionOut
from app.services.gemini_live import bridge_browser_to_gemini_live, is_gemini_live_configured
from app.services.persona_service import generate_and_persist_persona

router = APIRouter(tags=["interviews"])


def _details_from_profile(profile: CreatorProfile | None) -> dict[str, Any]:
    if profile is None:
        return TypedCreatorDetails().model_dump()
    return TypedCreatorDetails(
        full_name=profile.creator_name or "",
        instagram_handle=profile.instagram_handle or "",
        primary_niche=profile.primary_niche or "",
        sub_niche=profile.sub_niche or "",
        target_audience=profile.audience_expectations or profile.target_age_group or "",
        country=profile.country or "India",
        primary_language=profile.preferred_language or "English",
        production_style=profile.production_constraints or profile.storytelling_style or "",
    ).model_dump()


def _apply_details_to_profile(profile: CreatorProfile, details: dict[str, Any]) -> None:
    if details.get("full_name"):
        profile.creator_name = str(details["full_name"]).strip()
    if details.get("instagram_handle") is not None:
        profile.instagram_handle = str(details["instagram_handle"]).strip().lstrip("@")
    if details.get("primary_niche"):
        profile.primary_niche = str(details["primary_niche"]).strip()
    if details.get("sub_niche") is not None:
        profile.sub_niche = str(details["sub_niche"]).strip()
    if details.get("target_audience"):
        profile.audience_expectations = str(details["target_audience"]).strip()
    if details.get("country"):
        profile.country = str(details["country"]).strip()
    if details.get("primary_language"):
        profile.preferred_language = str(details["primary_language"]).strip()
    if details.get("production_style"):
        profile.production_constraints = str(details["production_style"]).strip()


async def _load_session_or_404(
    db: AsyncSession, session_id: UUID, workspace_id: UUID
) -> InterviewSession:
    session = (
        await db.execute(
            select(InterviewSession).where(
                InterviewSession.id == session_id,
                InterviewSession.workspace_id == workspace_id,
            )
        )
    ).scalar_one_or_none()
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview session not found.",
        )
    return session


async def _build_session_detail(
    db: AsyncSession, session: InterviewSession
) -> InterviewSessionDetailOut:
    settings = get_settings()
    turns = (
        await db.execute(
            select(InterviewTurn)
            .where(InterviewTurn.session_id == session.id)
            .order_by(InterviewTurn.sequence_number.asc())
        )
    ).scalars().all()
    base = InterviewSessionOut.model_validate(session).model_dump()
    return InterviewSessionDetailOut(
        **base,
        turns=[InterviewTurnOut.model_validate(t) for t in turns],
        gemini_live_configured=is_gemini_live_configured(settings),
        gemini_live_model=settings.gemini_live_model.strip() or None,
    )


async def _append_turn(
    db: AsyncSession,
    *,
    session_id: UUID,
    workspace_id: UUID,
    role: str,
    content: str,
    modality: str,
) -> InterviewTurn:
    max_seq = (
        await db.execute(
            select(func.coalesce(func.max(InterviewTurn.sequence_number), 0)).where(
                InterviewTurn.session_id == session_id
            )
        )
    ).scalar_one()
    turn = InterviewTurn(
        session_id=session_id,
        workspace_id=workspace_id,
        sequence_number=int(max_seq) + 1,
        role=role,
        content=content.strip(),
        modality=modality,
    )
    db.add(turn)
    await db.commit()
    await db.refresh(turn)
    return turn


@router.get("/interviews/config", response_model=InterviewConfigResponse)
async def get_interview_config(
    ctx: TenantContext = Depends(get_tenant_context),
) -> InterviewConfigResponse:
    settings = get_settings()
    configured = is_gemini_live_configured(settings)
    return InterviewConfigResponse(
        gemini_live_configured=configured,
        model_name=settings.gemini_live_model.strip() or None,
        message=(
            "Gemini Live voice interview is configured and ready."
            if configured
            else "Set GEMINI_API_KEY and GEMINI_LIVE_MODEL in backend/.env to enable real-time voice interviews."
        ),
    )


@router.post("/interviews", response_model=InterviewSessionDetailOut, status_code=status.HTTP_201_CREATED)
async def create_interview(
    payload: InterviewCreateRequest | None = None,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> InterviewSessionDetailOut:
    settings = get_settings()
    profile = (
        await db.execute(
            select(CreatorProfile).where(CreatorProfile.workspace_id == ctx.workspace.id)
        )
    ).scalar_one_or_none()

    merged_details = _details_from_profile(profile)
    if payload and payload.typed_details is not None:
        merged_details.update(payload.typed_details.model_dump())

    session = InterviewSession(
        workspace_id=ctx.workspace.id,
        user_id=ctx.user.id,
        status="active",
        model_name=settings.gemini_live_model.strip() or None,
        typed_details=merged_details,
        structured_summary={},
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return await _build_session_detail(db, session)


@router.get("/interviews", response_model=list[InterviewSessionOut])
async def list_interviews(
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> list[InterviewSessionOut]:
    sessions = (
        await db.execute(
            select(InterviewSession)
            .where(InterviewSession.workspace_id == ctx.workspace.id)
            .order_by(InterviewSession.created_at.desc())
            .limit(20)
        )
    ).scalars().all()
    return [InterviewSessionOut.model_validate(s) for s in sessions]


@router.get("/interviews/{session_id}", response_model=InterviewSessionDetailOut)
async def get_interview(
    session_id: UUID,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> InterviewSessionDetailOut:
    session = await _load_session_or_404(db, session_id, ctx.workspace.id)
    return await _build_session_detail(db, session)


@router.patch("/interviews/{session_id}/details", response_model=InterviewSessionDetailOut)
async def update_interview_details(
    session_id: UUID,
    payload: InterviewDetailsUpdateRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> InterviewSessionDetailOut:
    session = await _load_session_or_404(db, session_id, ctx.workspace.id)
    details_dict = payload.typed_details.model_dump()
    session.typed_details = details_dict

    profile = (
        await db.execute(
            select(CreatorProfile).where(CreatorProfile.workspace_id == ctx.workspace.id)
        )
    ).scalar_one_or_none()
    if profile is not None:
        _apply_details_to_profile(profile, details_dict)

    await db.commit()
    await db.refresh(session)
    return await _build_session_detail(db, session)


@router.post("/interviews/{session_id}/turns", response_model=InterviewTurnOut, status_code=status.HTTP_201_CREATED)
async def add_interview_turn(
    session_id: UUID,
    payload: InterviewTurnCreateRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> InterviewTurnOut:
    session = await _load_session_or_404(db, session_id, ctx.workspace.id)
    if session.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot add turns to a completed interview session.",
        )
    turn = await _append_turn(
        db,
        session_id=session.id,
        workspace_id=ctx.workspace.id,
        role=payload.role,
        content=payload.content,
        modality=payload.modality,
    )
    return InterviewTurnOut.model_validate(turn)


@router.post("/interviews/{session_id}/complete", response_model=InterviewCompleteResponse)
async def complete_interview(
    session_id: UUID,
    payload: InterviewCompleteRequest | None = None,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> InterviewCompleteResponse:
    req = payload or InterviewCompleteRequest()
    session = await _load_session_or_404(db, session_id, ctx.workspace.id)

    if req.typed_details is not None:
        session.typed_details = req.typed_details.model_dump()

    profile = (
        await db.execute(
            select(CreatorProfile).where(CreatorProfile.workspace_id == ctx.workspace.id)
        )
    ).scalar_one_or_none()
    if profile is None:
        profile = CreatorProfile(workspace_id=ctx.workspace.id)
        db.add(profile)
        await db.flush()

    _apply_details_to_profile(profile, session.typed_details)

    turns = (
        await db.execute(
            select(InterviewTurn)
            .where(InterviewTurn.session_id == session.id)
            .order_by(InterviewTurn.sequence_number.asc())
        )
    ).scalars().all()
    transcript = [{"role": t.role, "content": t.content, "modality": t.modality} for t in turns]

    session.status = "completed"
    session.completed_at = datetime.now(UTC)
    session.structured_summary = {
        "turn_count": len(turns),
        "user_turn_count": sum(1 for t in turns if t.role == "user"),
        "typed_details": session.typed_details,
    }
    await db.commit()

    persona_resp: ActivePersonaResponse | None = None
    if req.generate_persona:
        persona, version = await generate_and_persist_persona(
            db,
            ctx.workspace.id,
            profile,
            include_demo_analytics=ctx.workspace.demo_mode_enabled,
            notes=req.notes or f"Generated from voice interview session {session.id}",
            interview_transcript=transcript,
            typed_details=session.typed_details,
        )
        session.persona_version_id = version.id
        await db.commit()
        total = (
            await db.execute(
                select(func.count(PersonaVersion.id)).where(PersonaVersion.persona_id == persona.id)
            )
        ).scalar_one()
        persona_resp = ActivePersonaResponse(
            persona_id=persona.id,
            active_version_id=version.id,
            active_version=PersonaVersionOut.model_validate(version),
            total_versions=int(total),
        )

    await db.refresh(session)
    detail = await _build_session_detail(db, session)
    return InterviewCompleteResponse(session=detail, persona=persona_resp)


@router.websocket("/interviews/{session_id}/live")
async def interview_live_websocket(
    websocket: WebSocket,
    session_id: UUID,
    token: str = Query(default=""),
    db: AsyncSession = Depends(get_db),
) -> None:
    """Authenticated WebSocket gateway bridging browser audio/text to Gemini Live API."""
    # Authenticate JWT access token before accepting or immediately close with 4401
    if not token:
        await websocket.close(code=4401, reason="Missing authentication token.")
        return
    try:
        decoded = decode_token(token)
        if decoded.get("type") != "access":
            raise ValueError("Invalid token type.")
        user_id = UUID(decoded["sub"])
        workspace_id = UUID(decoded["wid"])
    except (jwt.InvalidTokenError, ValueError):
        await websocket.close(code=4401, reason="Invalid or expired token.")
        return

    row = (
        await db.execute(
            select(User, Workspace)
            .join(WorkspaceMember, WorkspaceMember.user_id == User.id)
            .join(Workspace, Workspace.id == WorkspaceMember.workspace_id)
            .where(User.id == user_id, Workspace.id == workspace_id, User.is_active.is_(True))
        )
    ).first()
    if row is None:
        await websocket.close(code=4403, reason="Workspace access denied.")
        return

    session = (
        await db.execute(
            select(InterviewSession).where(
                InterviewSession.id == session_id,
                InterviewSession.workspace_id == workspace_id,
            )
        )
    ).scalar_one_or_none()
    if session is None:
        await websocket.close(code=4404, reason="Interview session not found.")
        return

    await websocket.accept()

    async def _persist(role: str, content: str, modality: str) -> dict[str, Any]:
        # Use a dedicated short-lived session or the injected db session safely
        turn = await _append_turn(
            db,
            session_id=session.id,
            workspace_id=workspace_id,
            role=role,
            content=content,
            modality=modality,
        )
        return InterviewTurnOut.model_validate(turn).model_dump(mode="json")

    settings = get_settings()
    try:
        await bridge_browser_to_gemini_live(
            client_ws=websocket,
            settings=settings,
            typed_details=session.typed_details,
            persist_turn=_persist,
        )
    except WebSocketDisconnect:
        pass
