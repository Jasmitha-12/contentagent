import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.creator import CreatorProfile
from app.services.llm.provider import LLMProvider
from app.services.persona_service import generate_and_persist_persona
from tests.conftest import auth_headers, register_user


class MockGeminiProvider(LLMProvider):
    provider_name = "gemini"
    model_name = "gemini-2.5-flash-mock"

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict:
        return {
            "creator_identity": "Ravi — AI & Tech Educator in Telugu",
            "primary_niche": "Technology & AI",
            "sub_niche": "Telugu AI Storytelling",
            "content_positioning": "Breaks down complex AI breakthroughs into relatable Telugu stories.",
            "target_audience": "18-30 tech-curious Telugu speakers.",
            "language_and_communication_style": "Conversational Telugu with crisp English technical terms.",
            "content_pillars": ["AI Hardware", "Practical AI Tools"],
            "preferred_content_formats": ["Short-form Reels", "Storytelling"],
            "existing_strengths": ["Clear analogies"],
            "content_gaps": ["Need consistent weekly series"],
            "growth_objectives": ["Authority", "Brand collaborations"],
            "recommended_research_categories": ["AI Hardware", "LLM Tools"],
            "topics_to_prioritize": ["On-device AI"],
            "topics_to_avoid": ["Crypto hype"],
            "analytics_observations": ["No analytics imported yet; generated from onboarding only."],
        }


@pytest.mark.asyncio
async def test_resumable_onboarding_and_persona_versioning(client: AsyncClient) -> None:
    reg = await register_user(client, "ravi@example.com", "Ravi AI")
    headers = auth_headers(reg["access_token"])

    # Step 1 & 3 save including instagram_handle normalization and custom description
    bad_handle = await client.put(
        "/api/v1/onboarding",
        headers=headers,
        json={"instagram_handle": "invalid handle with spaces!"},
    )
    assert bad_handle.status_code == 422

    step3 = await client.put(
        "/api/v1/onboarding",
        headers=headers,
        json={
            "instagram_handle": "@ravi.ai_telugu",
            "creator_description": "Explaining AI hardware and workflows in Telugu.",
            "content_inspirations": "MKBHD, Veritasium",
            "primary_niche": "Technology & AI",
            "sub_niche": "Telugu AI Storytelling",
            "categories": ["AI Hardware", "AI Tools"],
            "topics_to_cover": ["Local LLMs", "AI chips"],
            "topics_to_avoid": ["Crypto scams"],
            "current_step": 4,
            "completed_steps": [1, 2, 3],
        },
    )
    assert step3.status_code == 200
    assert step3.json()["instagram_handle"] == "ravi.ai_telugu"
    assert step3.json()["creator_description"] == "Explaining AI hardware and workflows in Telugu."
    assert step3.json()["current_step"] == 4
    assert step3.json()["primary_niche"] == "Technology & AI"

    # Generate v1 (transparent deterministic fallback when no API key is configured)
    v1_resp = await client.post(
        "/api/v1/persona/generate",
        headers=headers,
        json={"notes": "Initial onboarding generation"},
    )
    assert v1_resp.status_code == 201
    v1 = v1_resp.json()
    assert v1["active_version"]["version_number"] == 1
    assert v1["active_version"]["source"] == "deterministic_fallback"
    assert v1["active_version"]["persona_data"]["primary_niche"] == "Technology & AI"

    # Edit persona -> creates v2
    edited_payload = dict(v1["active_version"]["persona_data"])
    edited_payload["sub_niche"] = "Deep-Dive Telugu AI Stories"
    v2_resp = await client.patch(
        "/api/v1/persona",
        headers=headers,
        json={"persona_data": edited_payload, "notes": "Refined sub-niche"},
    )
    assert v2_resp.status_code == 200
    v2 = v2_resp.json()
    assert v2["active_version"]["version_number"] == 2
    assert v2["active_version"]["is_edited"] is True
    assert v2["total_versions"] == 2

    # List versions
    versions = await client.get("/api/v1/persona/versions", headers=headers)
    assert versions.status_code == 200
    assert len(versions.json()) == 2

    # Rollback / activate v1
    rollback = await client.post(
        f"/api/v1/persona/versions/{v1['active_version_id']}/activate",
        headers=headers,
    )
    assert rollback.status_code == 200
    assert rollback.json()["active_version"]["version_number"] == 1


@pytest.mark.asyncio
async def test_persona_generation_with_mocked_gemini_provider(
    client: AsyncClient,
    db_session: AsyncSession,
) -> None:
    reg = await register_user(client, "gemini-user@example.com", "Ravi")
    ws_id = reg["workspace"]["id"]

    profile = (
        await db_session.execute(select(CreatorProfile))
    ).scalar_one()

    _, version = await generate_and_persist_persona(
        db_session,
        profile.workspace_id,
        profile,
        llm_provider=MockGeminiProvider(),
    )
    assert str(version.workspace_id) == ws_id
    assert version.source == "gemini"
    assert version.model_name == "gemini-2.5-flash-mock"
    assert version.persona_data["primary_niche"] == "Technology & AI"
