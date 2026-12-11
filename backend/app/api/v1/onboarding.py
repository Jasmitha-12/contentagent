from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context
from app.models.creator import CreatorProfile
from app.schemas.onboarding import CreatorProfileOut, OnboardingUpdateRequest

router = APIRouter(tags=["onboarding"])


async def _get_or_create_profile(db: AsyncSession, ctx: TenantContext) -> CreatorProfile:
    profile = (
        await db.execute(
            select(CreatorProfile).where(CreatorProfile.workspace_id == ctx.workspace.id)
        )
    ).scalar_one_or_none()
    if profile is None:
        profile = CreatorProfile(
            workspace_id=ctx.workspace.id,
            creator_name=ctx.user.full_name,
            timezone=ctx.workspace.timezone,
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)
    return profile


@router.get("/onboarding", response_model=CreatorProfileOut)
@router.get("/profile", response_model=CreatorProfileOut)
async def get_onboarding(
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> CreatorProfileOut:
    profile = await _get_or_create_profile(db, ctx)
    return CreatorProfileOut.model_validate(profile)


@router.put("/onboarding", response_model=CreatorProfileOut)
@router.patch("/profile", response_model=CreatorProfileOut)
async def update_onboarding(
    payload: OnboardingUpdateRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> CreatorProfileOut:
    profile = await _get_or_create_profile(db, ctx)
    updates = payload.model_dump(exclude_unset=True)
    for field_name, value in updates.items():
        setattr(profile, field_name, value)

    if payload.completed_steps is not None:
        profile.completed_steps = sorted({int(s) for s in payload.completed_steps if 1 <= int(s) <= 7})

    await db.commit()
    await db.refresh(profile)
    return CreatorProfileOut.model_validate(profile)
