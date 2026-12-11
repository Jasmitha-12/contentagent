from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context
from app.models.creator import CreatorPersona, CreatorProfile, PersonaVersion
from app.schemas.persona import (
    ActivePersonaResponse,
    PersonaGenerateRequest,
    PersonaUpdateRequest,
    PersonaVersionOut,
)
from app.services.persona_service import (
    generate_and_persist_persona,
    save_edited_persona_version,
)

router = APIRouter(tags=["persona"])


@router.post("/persona/generate", response_model=ActivePersonaResponse, status_code=status.HTTP_201_CREATED)
async def generate_persona(
    payload: PersonaGenerateRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> ActivePersonaResponse:
    profile = (
        await db.execute(
            select(CreatorProfile).where(CreatorProfile.workspace_id == ctx.workspace.id)
        )
    ).scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Complete onboarding basics before generating a persona.",
        )

    include_demo = payload.include_demo_analytics or ctx.workspace.demo_mode_enabled
    persona, version = await generate_and_persist_persona(
        db,
        ctx.workspace.id,
        profile,
        include_demo_analytics=include_demo,
        notes=payload.notes,
    )
    total = (
        await db.execute(
            select(func.count(PersonaVersion.id)).where(PersonaVersion.persona_id == persona.id)
        )
    ).scalar_one()
    return ActivePersonaResponse(
        persona_id=persona.id,
        active_version_id=version.id,
        active_version=PersonaVersionOut.model_validate(version),
        total_versions=int(total),
    )


@router.get("/persona", response_model=ActivePersonaResponse)
async def get_active_persona(
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> ActivePersonaResponse:
    persona = (
        await db.execute(
            select(CreatorPersona).where(CreatorPersona.workspace_id == ctx.workspace.id)
        )
    ).scalar_one_or_none()
    if persona is None or persona.active_version_id is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No creator persona has been generated yet.",
        )

    version = (
        await db.execute(
            select(PersonaVersion).where(
                PersonaVersion.id == persona.active_version_id,
                PersonaVersion.workspace_id == ctx.workspace.id,
            )
        )
    ).scalar_one_or_none()
    if version is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active persona version not found.",
        )
    total = (
        await db.execute(
            select(func.count(PersonaVersion.id)).where(PersonaVersion.persona_id == persona.id)
        )
    ).scalar_one()
    return ActivePersonaResponse(
        persona_id=persona.id,
        active_version_id=version.id,
        active_version=PersonaVersionOut.model_validate(version),
        total_versions=int(total),
    )


@router.patch("/persona", response_model=ActivePersonaResponse)
async def update_persona(
    payload: PersonaUpdateRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> ActivePersonaResponse:
    persona, version = await save_edited_persona_version(
        db,
        ctx.workspace.id,
        payload.persona_data,
        notes=payload.notes,
    )
    total = (
        await db.execute(
            select(func.count(PersonaVersion.id)).where(PersonaVersion.persona_id == persona.id)
        )
    ).scalar_one()
    return ActivePersonaResponse(
        persona_id=persona.id,
        active_version_id=version.id,
        active_version=PersonaVersionOut.model_validate(version),
        total_versions=int(total),
    )


@router.get("/persona/versions", response_model=list[PersonaVersionOut])
async def list_persona_versions(
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> list[PersonaVersionOut]:
    stmt = (
        select(PersonaVersion)
        .where(PersonaVersion.workspace_id == ctx.workspace.id)
        .order_by(PersonaVersion.version_number.desc())
    )
    versions = list((await db.execute(stmt)).scalars().all())
    return [PersonaVersionOut.model_validate(v) for v in versions]


@router.post("/persona/versions/{version_id}/activate", response_model=ActivePersonaResponse)
async def activate_persona_version(
    version_id: UUID,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> ActivePersonaResponse:
    version = (
        await db.execute(
            select(PersonaVersion).where(
                PersonaVersion.id == version_id,
                PersonaVersion.workspace_id == ctx.workspace.id,
            )
        )
    ).scalar_one_or_none()
    if version is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Persona version not found in this workspace.",
        )

    persona = (
        await db.execute(
            select(CreatorPersona).where(
                CreatorPersona.id == version.persona_id,
                CreatorPersona.workspace_id == ctx.workspace.id,
            )
        )
    ).scalar_one()
    persona.active_version_id = version.id
    await db.commit()
    await db.refresh(persona)

    total = (
        await db.execute(
            select(func.count(PersonaVersion.id)).where(PersonaVersion.persona_id == persona.id)
        )
    ).scalar_one()
    return ActivePersonaResponse(
        persona_id=persona.id,
        active_version_id=version.id,
        active_version=PersonaVersionOut.model_validate(version),
        total_versions=int(total),
    )
