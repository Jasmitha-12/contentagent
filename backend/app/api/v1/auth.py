import re
import uuid

import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.creator import CreatorProfile
from app.models.identity import AuditLog, User, Workspace, WorkspaceMember
from app.schemas.auth import (
    LoginRequest,
    MeResponse,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
    WorkspaceOut,
    WorkspaceUpdateRequest,
)

router = APIRouter(tags=["auth"])


def _slugify(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "creator"
    return f"{base[:48]}-{uuid.uuid4().hex[:6]}"


@router.post("/auth/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(
    payload: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    existing = (
        await db.execute(select(User).where(User.email == payload.email.lower()))
    ).scalar_one_or_none()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    settings = get_settings()
    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        is_active=True,
    )
    db.add(user)
    await db.flush()

    ws_name = (payload.workspace_name or f"{payload.full_name.strip()}'s Studio").strip()
    workspace = Workspace(
        name=ws_name,
        slug=_slugify(ws_name),
        default_currency=settings.default_currency,
        timezone="Asia/Kolkata" if payload.country.lower() == "india" else "UTC",
        demo_mode_enabled=False,
    )
    db.add(workspace)
    await db.flush()

    db.add(WorkspaceMember(workspace_id=workspace.id, user_id=user.id, role="owner"))
    db.add(
        CreatorProfile(
            workspace_id=workspace.id,
            creator_name=user.full_name,
            creator_type=payload.creator_type,
            country=payload.country,
            timezone=workspace.timezone,
            preferred_language=payload.preferred_language,
            current_step=1,
            completed_steps=[],
            onboarding_completed=False,
        )
    )
    db.add(
        AuditLog(
            workspace_id=workspace.id,
            user_id=user.id,
            action="auth.register",
            resource_type="workspace",
            resource_id=str(workspace.id),
            details={"email": user.email},
        )
    )
    await db.commit()
    await db.refresh(user)
    await db.refresh(workspace)

    return TokenResponse(
        access_token=create_access_token(user.id, workspace.id),
        refresh_token=create_refresh_token(user.id, workspace.id),
        user=UserOut.model_validate(user),
        workspace=WorkspaceOut.model_validate(workspace),
    )


@router.post("/auth/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    user = (
        await db.execute(select(User).where(User.email == payload.email.lower()))
    ).scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been disabled.",
        )

    ws_row = (
        await db.execute(
            select(Workspace)
            .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
            .where(WorkspaceMember.user_id == user.id)
            .order_by(WorkspaceMember.created_at.asc())
        )
    ).scalars().first()
    if ws_row is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No workspace is associated with this account.",
        )

    return TokenResponse(
        access_token=create_access_token(user.id, ws_row.id),
        refresh_token=create_refresh_token(user.id, ws_row.id),
        user=UserOut.model_validate(user),
        workspace=WorkspaceOut.model_validate(ws_row),
    )


@router.post("/auth/refresh", response_model=TokenResponse)
async def refresh_token(
    payload: RefreshRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    try:
        decoded = decode_token(payload.refresh_token)
    except jwt.InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        ) from exc

    if decoded.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type for refresh.",
        )

    user_id = uuid.UUID(decoded["sub"])
    workspace_id = uuid.UUID(decoded["wid"])
    row = (
        await db.execute(
            select(User, Workspace)
            .join(WorkspaceMember, WorkspaceMember.user_id == User.id)
            .join(Workspace, Workspace.id == WorkspaceMember.workspace_id)
            .where(User.id == user_id, Workspace.id == workspace_id, User.is_active.is_(True))
        )
    ).first()
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account or workspace is no longer active.",
        )
    user, workspace = row
    return TokenResponse(
        access_token=create_access_token(user.id, workspace.id),
        refresh_token=create_refresh_token(user.id, workspace.id),
        user=UserOut.model_validate(user),
        workspace=WorkspaceOut.model_validate(workspace),
    )


@router.post("/auth/logout")
async def logout(ctx: TenantContext = Depends(get_tenant_context)) -> dict[str, str]:
    return {"status": "logged_out", "user_id": str(ctx.user.id)}


@router.get("/me", response_model=MeResponse)
async def get_me(ctx: TenantContext = Depends(get_tenant_context)) -> MeResponse:
    return MeResponse(
        user=UserOut.model_validate(ctx.user),
        workspace=WorkspaceOut.model_validate(ctx.workspace),
        role=ctx.role,
    )


@router.get("/workspace", response_model=WorkspaceOut)
async def get_workspace(ctx: TenantContext = Depends(get_tenant_context)) -> WorkspaceOut:
    return WorkspaceOut.model_validate(ctx.workspace)


@router.patch("/workspace", response_model=WorkspaceOut)
async def update_workspace(
    payload: WorkspaceUpdateRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> WorkspaceOut:
    workspace = (
        await db.execute(select(Workspace).where(Workspace.id == ctx.workspace.id))
    ).scalar_one()
    if payload.name is not None:
        workspace.name = payload.name.strip()
    if payload.default_currency is not None:
        workspace.default_currency = payload.default_currency.upper()
    if payload.timezone is not None:
        workspace.timezone = payload.timezone.strip()
    await db.commit()
    await db.refresh(workspace)
    return WorkspaceOut.model_validate(workspace)
