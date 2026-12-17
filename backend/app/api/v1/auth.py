import re
import uuid
from datetime import UTC, datetime, timedelta

import jwt
from fastapi import APIRouter, Body, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context
from app.core.firebase import verify_firebase_id_token
from app.core.rate_limit import check_auth_rate_limit
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.creator import CreatorProfile
from app.models.identity import AuditLog, RefreshToken, User, Workspace, WorkspaceMember
from app.schemas.auth import (
    FirebaseAuthRequest,
    LoginRequest,
    LogoutRequest,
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


async def _issue_session_tokens(
    db: AsyncSession,
    user: User,
    workspace: Workspace,
) -> tuple[TokenResponse, uuid.UUID]:
    """Mint access + refresh JWTs and persist the hashed refresh token server-side."""
    settings = get_settings()
    token_id = uuid.uuid4()
    access = create_access_token(user.id, workspace.id)
    refresh = create_refresh_token(user.id, workspace.id, jti=token_id)
    expires_at = datetime.now(UTC) + timedelta(days=settings.refresh_token_expire_days)

    db.add(
        RefreshToken(
            id=token_id,
            user_id=user.id,
            workspace_id=workspace.id,
            token_hash=hash_token(refresh),
            expires_at=expires_at,
        )
    )
    return (
        TokenResponse(
            access_token=access,
            refresh_token=refresh,
            user=UserOut.model_validate(user),
            workspace=WorkspaceOut.model_validate(workspace),
        ),
        token_id,
    )


@router.post(
    "/auth/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(check_auth_rate_limit)],
)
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
    await db.flush()
    await db.refresh(user)
    await db.refresh(workspace)
    token_resp, _ = await _issue_session_tokens(db, user, workspace)
    await db.commit()
    return token_resp


@router.post(
    "/auth/login",
    response_model=TokenResponse,
    dependencies=[Depends(check_auth_rate_limit)],
)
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

    token_resp, _ = await _issue_session_tokens(db, user, ws_row)
    await db.commit()
    return token_resp


@router.post(
    "/auth/firebase",
    response_model=TokenResponse,
    dependencies=[Depends(check_auth_rate_limit)],
)
async def firebase_auth(
    payload: FirebaseAuthRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """Verify a Firebase ID token and return a workspace-scoped Creatored session."""
    try:
        identity = verify_firebase_id_token(payload.id_token)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Firebase authentication failed: {exc}",
        ) from exc

    settings = get_settings()
    user = (
        await db.execute(select(User).where(User.email == identity.email))
    ).scalar_one_or_none()

    if user is None:
        resolved_name = (payload.full_name or identity.full_name).strip() or "Creator"
        user = User(
            email=identity.email,
            full_name=resolved_name,
            # Random unguessable hash since authentication is managed by Firebase
            password_hash=hash_password(uuid.uuid4().hex + uuid.uuid4().hex),
            is_active=True,
        )
        db.add(user)
        await db.flush()

        ws_name = (payload.workspace_name or f"{resolved_name}'s Studio").strip()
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
                creator_name=resolved_name,
                creator_type="solo_creator",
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
                action="auth.firebase_register",
                resource_type="workspace",
                resource_id=str(workspace.id),
                details={"email": user.email, "firebase_uid": identity.uid},
            )
        )
        await db.commit()
        await db.refresh(user)
        await db.refresh(workspace)
    else:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This account has been disabled.",
            )
        workspace = (
            await db.execute(
                select(Workspace)
                .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
                .where(WorkspaceMember.user_id == user.id)
                .order_by(WorkspaceMember.created_at.asc())
            )
        ).scalars().first()
        if workspace is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No workspace is associated with this account.",
            )

    token_resp, _ = await _issue_session_tokens(db, user, workspace)
    await db.commit()
    return token_resp


@router.post(
    "/auth/refresh",
    response_model=TokenResponse,
    dependencies=[Depends(check_auth_rate_limit)],
)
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

    token_digest = hash_token(payload.refresh_token)
    stored = (
        await db.execute(select(RefreshToken).where(RefreshToken.token_hash == token_digest))
    ).scalar_one_or_none()
    now = datetime.now(UTC)
    if stored is None or stored.revoked_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has been revoked or is not recognized.",
        )
    stored_exp = (
        stored.expires_at.replace(tzinfo=UTC)
        if stored.expires_at.tzinfo is None
        else stored.expires_at
    )
    if stored_exp <= now:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token has expired.",
        )

    user_id = uuid.UUID(decoded["sub"])
    workspace_id = uuid.UUID(decoded["wid"])
    if stored.user_id != user_id or stored.workspace_id != workspace_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token ownership mismatch.",
        )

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

    # Rotate refresh token: revoke old record and link to replacement
    token_resp, new_token_id = await _issue_session_tokens(db, user, workspace)
    stored.revoked_at = now
    stored.replaced_by_token_id = new_token_id
    await db.commit()
    return token_resp


@router.post("/auth/logout")
async def logout(
    payload: LogoutRequest | None = Body(default=None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str | int]:
    now = datetime.now(UTC)
    revoked_count = 0

    if payload is not None and payload.refresh_token:
        digest = hash_token(payload.refresh_token)
        stored = (
            await db.execute(
                select(RefreshToken).where(
                    RefreshToken.token_hash == digest,
                    RefreshToken.user_id == ctx.user.id,
                    RefreshToken.revoked_at.is_(None),
                )
            )
        ).scalar_one_or_none()
        if stored is not None:
            stored.revoked_at = now
            revoked_count = 1
    else:
        active_tokens = (
            await db.execute(
                select(RefreshToken).where(
                    RefreshToken.user_id == ctx.user.id,
                    RefreshToken.workspace_id == ctx.workspace.id,
                    RefreshToken.revoked_at.is_(None),
                )
            )
        ).scalars().all()
        for tok in active_tokens:
            tok.revoked_at = now
            revoked_count += 1

    await db.commit()
    return {
        "status": "logged_out",
        "user_id": str(ctx.user.id),
        "revoked_count": revoked_count,
    }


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
