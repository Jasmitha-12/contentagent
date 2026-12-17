import json
import logging
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.creator import CreatorPersona, CreatorProfile, PersonaVersion
from app.schemas.analytics import AnalyticsOverviewResponse
from app.schemas.persona import PersonaPayload
from app.services.analytics_service import build_analytics_overview
from app.services.llm.provider import LLMProvider, get_llm_provider

logger = logging.getLogger(__name__)

PERSONA_SYSTEM_PROMPT = """You are the Creator Intelligence Persona Architect for Creator Intelligence & Revenue OS.
Generate a structured JSON creator persona grounded strictly in the provided onboarding answers, voice interview transcript (when present), typed creator details, and measured analytics summary.
CRITICAL RULES:
- Never fabricate follower counts, view counts, engagement rates, audience demographics, or facts not present in the input.
- If a detail is uncertain or inferred from limited context, list it in `needs_confirmation` for the creator to verify.
- Record provenance in `field_sources` (e.g. `typed_details`, `voice_transcript`, `onboarding_profile`, or `inferred_confirm`).
- If analytics are unavailable, state that explicitly in analytics_observations rather than inventing numbers.
- Return ONLY valid JSON matching the exact keys requested."""


def _build_deterministic_persona(
    profile: CreatorProfile,
    analytics: AnalyticsOverviewResponse,
    interview_transcript: list[dict[str, str]] | None = None,
    typed_details: dict[str, str] | None = None,
) -> PersonaPayload:
    """Transparent deterministic fallback when no external LLM key is configured."""
    td = typed_details or {}
    name = (td.get("full_name") or profile.creator_name or "Creator").strip()
    niche = (td.get("primary_niche") or profile.primary_niche or "Digital Content").strip()
    sub_niche = (td.get("sub_niche") or profile.sub_niche or "General").strip()
    language = (td.get("primary_language") or profile.preferred_language or "English").strip()
    audience_geo = (td.get("country") or profile.target_geography or profile.country or "Global").strip()
    audience_age = profile.target_age_group or "18-34"
    target_aud_typed = (td.get("target_audience") or "").strip()
    production_style = (td.get("production_style") or profile.production_constraints or "").strip()
    tone = profile.tone or "conversational"
    storytelling = profile.storytelling_style or "clear, practical explanations"

    user_turns = [t["content"].strip() for t in (interview_transcript or []) if t.get("role") == "user" and t.get("content", "").strip()]
    has_transcript = len(user_turns) > 0

    field_sources: dict[str, str] = {
        "creator_identity": "typed_details" if td.get("full_name") else "onboarding_profile",
        "primary_niche": "typed_details" if td.get("primary_niche") else "onboarding_profile",
        "sub_niche": "typed_details" if td.get("sub_niche") else "onboarding_profile",
        "target_audience": "typed_details" if target_aud_typed else "onboarding_profile",
        "production_preferences": "typed_details" if td.get("production_style") else "onboarding_profile",
    }
    if has_transcript:
        field_sources["voice_interview"] = f"voice_transcript ({len(user_turns)} creator turns)"

    needs_confirmation: list[str] = []
    if not profile.audience_problems:
        needs_confirmation.append("Audience pain points were not explicitly listed; please review and add key audience struggles.")
    if not production_style:
        needs_confirmation.append("Production preferences not specified; confirm your filming/editing setup.")
    if not profile.topics_to_avoid:
        needs_confirmation.append("Boundaries / topics to avoid are empty; confirm if there are topics you want excluded.")

    pillars = profile.content_pillars or profile.categories or [niche]
    formats = profile.content_formats or ["short_form_videos", "educational"]
    objectives = profile.objectives or ["reach", "followers"]
    topics_cover = profile.topics_to_cover or profile.categories or [niche]
    topics_avoid = profile.topics_to_avoid or []

    strengths: list[str] = [
        f"Focused positioning in {niche}" + (f" ({sub_niche})" if profile.sub_niche else ""),
        f"Clear communication in {language} with a {tone} tone",
    ]
    if profile.already_creating_in_niche:
        strengths.append("Active publishing experience in the core niche")

    gaps: list[str] = []
    if analytics.total_posts == 0:
        gaps.append("No historical post analytics imported yet — import CSV or log posts to establish a baseline.")
    else:
        if analytics.avg_engagement_rate_by_reach is not None:
            strengths.append(
                f"Measured average engagement rate by reach: {analytics.avg_engagement_rate_by_reach}% across {analytics.total_posts} recorded posts"
            )
        if len(analytics.format_breakdown) == 1:
            gaps.append(
                f"Content history currently concentrates on a single format ({analytics.format_breakdown[0].content_type}); test a secondary format."
            )
    if profile.transitioning_niche and profile.target_transition_niche:
        gaps.append(
            f"Planned transition toward {profile.target_transition_niche} requires bridging content for existing followers."
        )
    if not gaps:
        gaps.append("Expand repeatable series formats tied to recurring audience questions.")

    observations: list[str] = []
    if analytics.total_posts == 0:
        observations.append(
            "No Instagram analytics imported yet. Persona built strictly from onboarding inputs without fabricating metrics."
        )
    else:
        provenance_label = ", ".join(analytics.data_provenance)
        prefix = "[DEMO DATA] " if analytics.is_demo_mode else ""
        observations.append(
            f"{prefix}Analyzed {analytics.total_posts} posts (source: {provenance_label})."
        )
        if analytics.latest_follower_count is not None:
            observations.append(
                f"{prefix}Latest recorded follower count: {analytics.latest_follower_count:,}."
            )
        if analytics.avg_engagement_rate_by_reach is not None:
            observations.append(
                f"{prefix}Average engagement rate by reach: {analytics.avg_engagement_rate_by_reach}%."
            )
        if analytics.format_breakdown:
            top_fmt = max(
                analytics.format_breakdown,
                key=lambda item: item.avg_engagement_rate_by_reach or -1.0,
            )
            observations.append(
                f"{prefix}Top observed format in recorded data: {top_fmt.content_type} ({top_fmt.post_count} posts)."
            )

    research_categories = list(dict.fromkeys([c for c in [niche, sub_niche, *profile.categories] if c]))

    return PersonaPayload(
        creator_identity=f"{name} — {niche} creator on {profile.primary_platform.title()} speaking in {language}",
        primary_niche=niche,
        sub_niche=sub_niche,
        content_positioning=(
            f"Delivers {tone} {niche} content ({sub_niche}) using {storytelling} "
            f"tailored for {target_aud_typed or audience_age} audiences in {audience_geo}."
        ),
        target_audience=(
            target_aud_typed
            if target_aud_typed
            else (
                f"{audience_age} audience in {audience_geo} ({profile.audience_language or language}), "
                f"knowledge level: {profile.audience_knowledge_level.replace('_', ' ')}."
            )
        ),
        language_and_communication_style=(
            f"Primary language: {language}. Tone: {tone}. Storytelling style: {storytelling}. "
            f"Posting cadence: {profile.posting_frequency.replace('_', ' ')}."
        ),
        content_pillars=pillars,
        preferred_content_formats=formats,
        existing_strengths=strengths,
        content_gaps=gaps,
        growth_objectives=objectives,
        recommended_research_categories=research_categories,
        topics_to_prioritize=topics_cover,
        topics_to_avoid=topics_avoid,
        analytics_observations=observations,
        audience_pain_points=profile.audience_problems or [],
        production_preferences=production_style or "Not specified yet — confirm filming and editing preferences.",
        field_sources=field_sources,
        needs_confirmation=needs_confirmation,
    )


def _build_llm_prompt(
    profile: CreatorProfile,
    analytics: AnalyticsOverviewResponse,
    interview_transcript: list[dict[str, str]] | None = None,
    typed_details: dict[str, str] | None = None,
) -> str:
    context = {
        "typed_details": typed_details or {},
        "questionnaire_answers": profile.questionnaire_answers or {},
        "voice_interview_transcript": interview_transcript or [],
        "onboarding": {
            "creator_name": profile.creator_name,
            "instagram_handle": profile.instagram_handle,
            "creator_description": profile.creator_description,
            "creator_type": profile.creator_type,
            "primary_platform": profile.primary_platform,
            "country": profile.country,
            "preferred_language": profile.preferred_language,
            "primary_niche": profile.primary_niche,
            "sub_niche": profile.sub_niche,
            "categories": profile.categories,
            "topics_to_cover": profile.topics_to_cover,
            "topics_to_avoid": profile.topics_to_avoid,
            "already_creating_in_niche": profile.already_creating_in_niche,
            "transitioning_niche": profile.transitioning_niche,
            "target_transition_niche": profile.target_transition_niche,
            "target_age_group": profile.target_age_group,
            "target_geography": profile.target_geography,
            "audience_language": profile.audience_language,
            "audience_interests": profile.audience_interests,
            "audience_problems": profile.audience_problems,
            "audience_expectations": profile.audience_expectations,
            "audience_knowledge_level": profile.audience_knowledge_level,
            "objectives": profile.objectives,
            "content_formats": profile.content_formats,
            "content_pillars": profile.content_pillars,
            "tone": profile.tone,
            "storytelling_style": profile.storytelling_style,
            "posting_frequency": profile.posting_frequency,
            "content_inspirations": profile.content_inspirations,
            "production_constraints": profile.production_constraints,
        },
        "measured_analytics": analytics.model_dump(mode="json"),
        "required_json_schema": PersonaPayload.model_json_schema(),
    }
    return (
        "Generate a Creator Persona JSON object matching `required_json_schema` using the data below:\n"
        + json.dumps(context, indent=2)
    )


async def generate_and_persist_persona(
    db: AsyncSession,
    workspace_id: UUID,
    profile: CreatorProfile,
    *,
    include_demo_analytics: bool = False,
    notes: str | None = None,
    llm_provider: LLMProvider | None = None,
    interview_transcript: list[dict[str, str]] | None = None,
    typed_details: dict[str, str] | None = None,
) -> tuple[CreatorPersona, PersonaVersion]:
    analytics = await build_analytics_overview(db, workspace_id, include_demo=include_demo_analytics)
    provider = llm_provider if llm_provider is not None else get_llm_provider()

    source = "deterministic_fallback"
    model_name: str | None = "deterministic-rule-v1"
    fallback_note = notes

    if provider is not None:
        try:
            raw_json = await provider.generate_json(
                PERSONA_SYSTEM_PROMPT,
                _build_llm_prompt(
                    profile,
                    analytics,
                    interview_transcript=interview_transcript,
                    typed_details=typed_details,
                ),
            )
            payload = PersonaPayload.model_validate(raw_json)
            source = provider.provider_name
            model_name = provider.model_name
        except Exception as exc:
            logger.warning("LLM persona generation failed; using deterministic fallback: %s", exc)
            payload = _build_deterministic_persona(
                profile,
                analytics,
                interview_transcript=interview_transcript,
                typed_details=typed_details,
            )
            fallback_note = (
                f"{notes + ' | ' if notes else ''}External LLM unavailable; generated via deterministic fallback."
            )
    else:
        payload = _build_deterministic_persona(
            profile,
            analytics,
            interview_transcript=interview_transcript,
            typed_details=typed_details,
        )
        fallback_note = (
            f"{notes + ' | ' if notes else ''}No LLM API key configured; generated via transparent deterministic fallback."
        )

    persona = (
        await db.execute(select(CreatorPersona).where(CreatorPersona.workspace_id == workspace_id))
    ).scalar_one_or_none()
    if persona is None:
        persona = CreatorPersona(workspace_id=workspace_id)
        db.add(persona)
        await db.flush()

    max_ver = (
        await db.execute(
            select(func.coalesce(func.max(PersonaVersion.version_number), 0)).where(
                PersonaVersion.persona_id == persona.id
            )
        )
    ).scalar_one()

    version = PersonaVersion(
        persona_id=persona.id,
        workspace_id=workspace_id,
        version_number=int(max_ver) + 1,
        source=source,
        model_name=model_name,
        is_edited=False,
        persona_data=payload.model_dump(mode="json"),
        analytics_context_used={
            "total_posts": analytics.total_posts,
            "is_demo_mode": analytics.is_demo_mode,
            "data_provenance": analytics.data_provenance,
            "latest_follower_count": analytics.latest_follower_count,
            "avg_engagement_rate_by_reach": analytics.avg_engagement_rate_by_reach,
        },
        notes=fallback_note,
    )
    db.add(version)
    await db.flush()

    persona.active_version_id = version.id
    await db.commit()
    await db.refresh(persona)
    await db.refresh(version)
    return persona, version


async def save_edited_persona_version(
    db: AsyncSession,
    workspace_id: UUID,
    payload: PersonaPayload,
    notes: str | None = None,
) -> tuple[CreatorPersona, PersonaVersion]:
    persona = (
        await db.execute(select(CreatorPersona).where(CreatorPersona.workspace_id == workspace_id))
    ).scalar_one_or_none()
    if persona is None:
        persona = CreatorPersona(workspace_id=workspace_id)
        db.add(persona)
        await db.flush()

    max_ver = (
        await db.execute(
            select(func.coalesce(func.max(PersonaVersion.version_number), 0)).where(
                PersonaVersion.persona_id == persona.id
            )
        )
    ).scalar_one()

    version = PersonaVersion(
        persona_id=persona.id,
        workspace_id=workspace_id,
        version_number=int(max_ver) + 1,
        source="manual_edit",
        model_name=None,
        is_edited=True,
        persona_data=payload.model_dump(mode="json"),
        analytics_context_used={},
        notes=notes or "Edited by creator",
    )
    db.add(version)
    await db.flush()
    persona.active_version_id = version.id
    await db.commit()
    await db.refresh(persona)
    await db.refresh(version)
    return persona, version
