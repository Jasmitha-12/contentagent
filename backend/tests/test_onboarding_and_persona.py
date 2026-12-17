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


@pytest.mark.asyncio
async def test_flashcard_questionnaire_persistence_isolation_and_persona_generation(
    client: AsyncClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.services import persona_service

    captured_prompt: dict[str, str] = {}

    class _CapturingGeminiProvider(MockGeminiProvider):
        async def generate_json(self, system_prompt: str, user_prompt: str) -> dict:
            captured_prompt["user_prompt"] = user_prompt
            return await super().generate_json(system_prompt, user_prompt)

    monkeypatch.setattr(persona_service, "get_llm_provider", lambda: _CapturingGeminiProvider())

    user_a = await register_user(client, "flash_a@example.com", "Kavya")
    user_b = await register_user(client, "flash_b@example.com", "Other")
    h_a = auth_headers(user_a["access_token"])
    h_b = auth_headers(user_b["access_token"])

    # Save partial flashcard progress (Q1..Q18, resume index 18)
    save_resp = await client.put(
        "/api/v1/onboarding",
        headers=h_a,
        json={
            "creator_name": "Kavya Menon",
            "instagram_handle": "@kavyabuilds",
            "primary_niche": "Technology & AI",
            "production_constraints": "Voiceovers with B-roll · 30–60 seconds",
            "tone": "Educational",
            "questionnaire_answers": {
                "full_name": "Kavya Menon",
                "motivation": "Wanted to demystify AI for students",
                "production_style": "Voiceovers with B-roll",
                "six_month_goal": "Launch a weekly AI series",
                "_currentIndex": 18,
            },
        },
    )
    assert save_resp.status_code == 200, save_resp.text
    assert save_resp.json()["questionnaire_answers"]["_currentIndex"] == 18

    # Refresh / restore returns exact saved answers and resume index
    restored = await client.get("/api/v1/onboarding", headers=h_a)
    assert restored.status_code == 200
    qa = restored.json()["questionnaire_answers"]
    assert qa["motivation"] == "Wanted to demystify AI for students"
    assert qa["_currentIndex"] == 18

    # Strict workspace isolation: User B does not see User A's answers
    other_profile = await client.get("/api/v1/onboarding", headers=h_b)
    assert other_profile.status_code == 200
    assert other_profile.json()["questionnaire_answers"] == {}

    # Generate persona -> questionnaire_answers included in Gemini prompt
    gen = await client.post(
        "/api/v1/persona/generate",
        headers=h_a,
        json={"notes": "Generated from 23-question flashcard onboarding"},
    )
    assert gen.status_code == 201, gen.text
    assert gen.json()["active_version"]["source"] == "gemini"
    assert "Launch a weekly AI series" in captured_prompt["user_prompt"]


@pytest.mark.asyncio
async def test_instagram_and_youtube_handle_verification_and_custom_category(
    client, monkeypatch
):
    from app.api.v1 import analytics as analytics_api

    reg = await register_user(client, "verify_handles@example.com", "Verify Handles")
    headers = auth_headers(reg["access_token"])

    class _FakeResp:
        def __init__(self, status_code: int, text: str, url: str):
            self.status_code = status_code
            self.text = text
            self.url = url

    class _FakeAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def get(self, url: str):
            if "instagram.com/real_creator/" in url:
                return _FakeResp(
                    200,
                    '<html><head><meta property="og:title" content="Real Creator (&#064;real_creator) • Instagram photos and videos" />'
                    '<meta property="og:url" content="https://www.instagram.com/real_creator/" /></head></html>',
                    url,
                )
            if "instagram.com/ghost_user_999/" in url:
                return _FakeResp(
                    200,
                    "<html><head><title>Instagram</title></head><body></body></html>",
                    url,
                )
            if "youtube.com/@RealChannel" in url:
                return _FakeResp(
                    200,
                    '<html><head><meta property="og:title" content="Real Channel" />'
                    '<link rel="canonical" href="https://www.youtube.com/channel/UC1234567890" /></head></html>',
                    url,
                )
            if "youtube.com/@NoSuchChannel999" in url:
                return _FakeResp(404, "<html><head><title>404 Not Found</title></head></html>", url)
            return _FakeResp(404, "", url)

    monkeypatch.setattr(analytics_api.httpx, "AsyncClient", _FakeAsyncClient)

    # Instagram: real profile verified
    ig_ok = await client.get(
        "/api/v1/integrations/instagram/verify-handle?handle=@real_creator",
        headers=headers,
    )
    assert ig_ok.status_code == 200
    assert ig_ok.json()["verified"] is True
    assert ig_ok.json()["status"] == "verified_public"
    assert ig_ok.json()["display_name"] == "Real Creator"

    # Instagram: non-existent handle with generic 200 shell is detected as not_found
    ig_missing = await client.get(
        "/api/v1/integrations/instagram/verify-handle?handle=ghost_user_999",
        headers=headers,
    )
    assert ig_missing.status_code == 200
    assert ig_missing.json()["verified"] is False
    assert ig_missing.json()["status"] == "not_found"

    # Instagram: invalid format
    ig_bad = await client.get(
        "/api/v1/integrations/instagram/verify-handle?handle=bad..handle",
        headers=headers,
    )
    assert ig_bad.status_code == 200
    assert ig_bad.json()["status"] == "invalid_format"

    # YouTube: real channel verified
    yt_ok = await client.get(
        "/api/v1/integrations/youtube/verify-handle?handle=@RealChannel",
        headers=headers,
    )
    assert yt_ok.status_code == 200
    assert yt_ok.json()["verified"] is True
    assert yt_ok.json()["status"] == "verified_public"
    assert yt_ok.json()["display_name"] == "Real Channel"

    # YouTube: missing channel returns not_found
    yt_missing = await client.get(
        "/api/v1/integrations/youtube/verify-handle?handle=NoSuchChannel999",
        headers=headers,
    )
    assert yt_missing.status_code == 200
    assert yt_missing.json()["verified"] is False
    assert yt_missing.json()["status"] == "not_found"

    # YouTube: too short -> invalid_format
    yt_bad = await client.get(
        "/api/v1/integrations/youtube/verify-handle?handle=ab",
        headers=headers,
    )
    assert yt_bad.status_code == 200
    assert yt_bad.json()["status"] == "invalid_format"

    # Persist youtube_handle and custom "Other" profile category
    saved = await client.put(
        "/api/v1/onboarding",
        headers=headers,
        json={
            "creator_name": "Real Creator",
            "instagram_handle": "@real_creator",
            "youtube_handle": "@RealChannel",
            "creator_type": "Tech Reviewer & Filmmaker",
        },
    )
    assert saved.status_code == 200, saved.text
    body = saved.json()
    assert body["instagram_handle"] == "real_creator"
    assert body["youtube_handle"] == "RealChannel"
    assert body["creator_type"] == "Tech Reviewer & Filmmaker"

