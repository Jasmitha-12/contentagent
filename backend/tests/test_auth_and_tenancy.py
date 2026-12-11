import pytest
from httpx import AsyncClient

from tests.conftest import auth_headers, register_user


@pytest.mark.asyncio
async def test_register_login_and_refresh(client: AsyncClient) -> None:
    reg = await register_user(client, "creator1@example.com", "Aarav Tech")
    assert reg["workspace"]["default_currency"] == "INR"
    assert reg["user"]["email"] == "creator1@example.com"

    # Duplicate email rejected
    dup = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Dup",
            "email": "creator1@example.com",
            "password": "StrongPass123!",
        },
    )
    assert dup.status_code == 409

    # Login with wrong password fails
    bad_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "creator1@example.com", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # Login with valid password succeeds
    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "creator1@example.com", "password": "StrongPass123!"},
    )
    assert login.status_code == 200
    tokens = login.json()

    # Refresh works
    refreshed = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": tokens["refresh_token"]},
    )
    assert refreshed.status_code == 200

    # /me returns workspace
    me = await client.get("/api/v1/me", headers=auth_headers(tokens["access_token"]))
    assert me.status_code == 200
    assert me.json()["workspace"]["id"] == reg["workspace"]["id"]


@pytest.mark.asyncio
async def test_strict_tenant_isolation(client: AsyncClient) -> None:
    user_a = await register_user(client, "alice@example.com", "Alice")
    user_b = await register_user(client, "bob@example.com", "Bob")

    headers_a = auth_headers(user_a["access_token"])
    headers_b = auth_headers(user_b["access_token"])

    # Alice creates a manual analytics entry and generates a persona
    entry_resp = await client.post(
        "/api/v1/analytics/manual",
        headers=headers_a,
        json={
            "post_title": "Alice Private Reel",
            "content_type": "reel",
            "reach": 10000,
            "likes": 500,
            "comments": 40,
        },
    )
    assert entry_resp.status_code == 201
    entry_id = entry_resp.json()["id"]

    persona_a = await client.post(
        "/api/v1/persona/generate",
        headers=headers_a,
        json={"notes": "Alice initial"},
    )
    assert persona_a.status_code == 201
    version_a_id = persona_a.json()["active_version_id"]

    # Bob cannot see Alice's analytics
    bob_list = await client.get("/api/v1/analytics/content", headers=headers_b)
    assert bob_list.status_code == 200
    assert bob_list.json() == []

    # Bob cannot delete Alice's analytics entry
    bob_del = await client.delete(f"/api/v1/analytics/entries/{entry_id}", headers=headers_b)
    assert bob_del.status_code == 404

    # Bob cannot see Alice's persona or activate Alice's persona version
    bob_persona = await client.get("/api/v1/persona", headers=headers_b)
    assert bob_persona.status_code == 404

    bob_activate = await client.post(
        f"/api/v1/persona/versions/{version_a_id}/activate",
        headers=headers_b,
    )
    assert bob_activate.status_code == 404
