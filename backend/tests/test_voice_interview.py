"""Milestone 2 tests: Voice Interview sessions, WebSocket auth/config errors, transcripts, persona generation, and isolation."""

from __future__ import annotations

from typing import Any

import pytest
from fastapi.testclient import TestClient
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.main import app
from app.services.llm.provider import LLMProvider
from tests.conftest import auth_headers, register_user


class _MockGeminiPersonaProvider(LLMProvider):
    provider_name = "gemini"
    model_name = "gemini-2.5-flash-mock"

    async def generate_json(self, system_prompt: str, user_prompt: str) -> dict[str, Any]:
        assert "voice_interview_transcript" in user_prompt
        return {
            "creator_identity": "Meera Nair — Practical Personal Finance Creator",
            "primary_niche": "Personal Finance",
            "sub_niche": "First-job investing in India",
            "content_positioning": "Breaks down SIPs and tax saving for young professionals in plain English.",
            "target_audience": "22-30 salaried professionals in Tier-1/2 Indian cities",
            "language_and_communication_style": "Warm, direct, jargon-free English with visual examples",
            "content_pillars": ["Salary budgeting", "Index funds", "Tax basics"],
            "preferred_content_formats": ["Talking-head Reels", "Screen-recorded walkthroughs"],
            "existing_strengths": ["Clear real-life salary examples"],
            "content_gaps": ["No analytics imported yet"],
            "growth_objectives": ["Build newsletter subscribers", "Land ethical fintech sponsorships"],
            "recommended_research_categories": ["Personal Finance", "Indian tax updates", "SIP investing"],
            "topics_to_prioritize": ["Monthly budget templates", "Emergency fund sizing"],
            "topics_to_avoid": ["Crypto speculation", "Get-rich-quick trading"],
            "analytics_observations": ["No analytics imported yet."],
            "audience_pain_points": ["Confused by tax regimes", "Afraid of stock market jargon"],
            "production_preferences": "Solo iPhone filming with lapel mic and crisp captions",
            "field_sources": {
                "primary_niche": "typed_details",
                "audience_pain_points": "voice_transcript",
                "topics_to_avoid": "voice_transcript",
            },
            "needs_confirmation": ["Confirm preferred weekly posting cadence."],
        }


@pytest.mark.asyncio
async def test_interview_lifecycle_transcript_persona_generation_and_edit(
    client: AsyncClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.services import persona_service

    monkeypatch.setattr(persona_service, "get_llm_provider", lambda: _MockGeminiPersonaProvider())

    user = await register_user(client, "meera@example.com", "Meera Nair")
    headers = auth_headers(user["access_token"])

    # 1. Config endpoint returns valid boolean status
    cfg = await client.get("/api/v1/interviews/config", headers=headers)
    assert cfg.status_code == 200
    assert isinstance(cfg.json()["gemini_live_configured"], bool)

    # 2. Create interview session with typed details
    created = await client.post(
        "/api/v1/interviews",
        headers=headers,
        json={
            "typed_details": {
                "full_name": "Meera Nair",
                "instagram_handle": "@meerafinance",
                "primary_niche": "Personal Finance",
                "sub_niche": "First-job investing",
                "target_audience": "22-30 salaried professionals",
                "country": "India",
                "primary_language": "English",
                "production_style": "Solo iPhone + lapel mic",
            }
        },
    )
    assert created.status_code == 201, created.text
    session_id = created.json()["id"]
    assert created.json()["status"] == "active"

    # 3. Persist conversation turns
    t1 = await client.post(
        f"/api/v1/interviews/{session_id}/turns",
        headers=headers,
        json={
            "role": "assistant",
            "content": "Welcome Meera! What problems does your audience struggle with most?",
            "modality": "audio",
        },
    )
    assert t1.status_code == 201
    t2 = await client.post(
        f"/api/v1/interviews/{session_id}/turns",
        headers=headers,
        json={
            "role": "user",
            "content": "They are confused by tax regimes and want to avoid crypto speculation.",
            "modality": "audio",
        },
    )
    assert t2.status_code == 201

    detail = await client.get(f"/api/v1/interviews/{session_id}", headers=headers)
    assert detail.status_code == 200
    assert len(detail.json()["turns"]) == 2
    assert detail.json()["turns"][0]["sequence_number"] == 1
    assert detail.json()["turns"][1]["sequence_number"] == 2

    # 4. Complete interview and generate persona via mocked Gemini provider
    completed = await client.post(
        f"/api/v1/interviews/{session_id}/complete",
        headers=headers,
        json={"generate_persona": True},
    )
    assert completed.status_code == 200, completed.text
    body = completed.json()
    assert body["session"]["status"] == "completed"
    assert body["persona"] is not None
    assert body["persona"]["active_version"]["source"] == "gemini"
    pdata = body["persona"]["active_version"]["persona_data"]
    assert "Confused by tax regimes" in pdata["audience_pain_points"]
    assert pdata["field_sources"]["audience_pain_points"] == "voice_transcript"
    assert len(pdata["needs_confirmation"]) == 1
    assert body["session"]["persona_version_id"] == body["persona"]["active_version_id"]

    # 5. Creator edits and confirms persona (creates version 2)
    pdata["topics_to_prioritize"].append("Health insurance basics")
    edited = await client.patch(
        "/api/v1/persona",
        headers=headers,
        json={"persona_data": pdata, "notes": "Confirmed after interview review"},
    )
    assert edited.status_code == 200, edited.text
    assert edited.json()["active_version"]["version_number"] == 2
    assert edited.json()["active_version"]["is_edited"] is True


@pytest.mark.asyncio
async def test_interview_workspace_isolation(client: AsyncClient) -> None:
    user_a = await register_user(client, "int_a@example.com", "Creator A")
    user_b = await register_user(client, "int_b@example.com", "Creator B")

    created = await client.post("/api/v1/interviews", headers=auth_headers(user_a["access_token"]))
    assert created.status_code == 201
    sid = created.json()["id"]

    # User B cannot access, update, append turns, or complete User A's session
    h_b = auth_headers(user_b["access_token"])
    assert (await client.get(f"/api/v1/interviews/{sid}", headers=h_b)).status_code == 404
    assert (
        await client.post(
            f"/api/v1/interviews/{sid}/turns",
            headers=h_b,
            json={"role": "user", "content": "Injected", "modality": "text"},
        )
    ).status_code == 404
    assert (await client.post(f"/api/v1/interviews/{sid}/complete", headers=h_b)).status_code == 404


@pytest.mark.asyncio
async def test_websocket_auth_isolation_and_unconfigured_gemini_error(
    client: AsyncClient,
    db_session: AsyncSession,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core.config import Settings
    from app.api.v1 import interview as interview_router

    user_a = await register_user(client, "ws_a@example.com", "WS A")
    user_b = await register_user(client, "ws_b@example.com", "WS B")

    created = await client.post("/api/v1/interviews", headers=auth_headers(user_a["access_token"]))
    sid = created.json()["id"]

    # Force unconfigured Gemini Live settings
    monkeypatch.setattr(
        interview_router,
        "get_settings",
        lambda: Settings(gemini_api_key="", gemini_live_model=""),
    )

    async def _override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    try:
        with TestClient(app) as sync_client:
            # 1. Missing token rejected
            with pytest.raises(Exception):
                with sync_client.websocket_connect(f"/api/v1/interviews/{sid}/live"):
                    pass

            # 2. Wrong workspace token rejected (4404)
            with pytest.raises(Exception):
                with sync_client.websocket_connect(
                    f"/api/v1/interviews/{sid}/live?token={user_b['access_token']}"
                ):
                    pass

            # 3. Valid token receives honest gemini_live_not_configured error
            with sync_client.websocket_connect(
                f"/api/v1/interviews/{sid}/live?token={user_a['access_token']}"
            ) as ws:
                msg = ws.receive_json()
                assert msg["type"] == "error"
                assert msg["code"] == "gemini_live_not_configured"
    finally:
        app.dependency_overrides.clear()
