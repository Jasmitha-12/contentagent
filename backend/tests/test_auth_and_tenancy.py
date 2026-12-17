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


@pytest.mark.asyncio
async def test_firebase_auth_provisions_workspace_and_returns_session(
    client: AsyncClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.api.v1 import auth as auth_router
    from app.core.firebase import FirebaseIdentity

    def _fake_verify(id_token: str) -> FirebaseIdentity:
        assert id_token == "fake-valid-firebase-id-token-123456"
        return FirebaseIdentity(
            uid="fb-uid-001",
            email="fbcreator@example.com",
            full_name="Firebase Creator",
            email_verified=True,
        )

    monkeypatch.setattr(auth_router, "verify_firebase_id_token", _fake_verify)

    # First sign-in auto-provisions isolated workspace
    resp1 = await client.post(
        "/api/v1/auth/firebase",
        json={"id_token": "fake-valid-firebase-id-token-123456"},
    )
    assert resp1.status_code == 200, resp1.text
    body1 = resp1.json()
    assert body1["user"]["email"] == "fbcreator@example.com"
    assert body1["workspace"]["default_currency"] == "INR"

    # Second sign-in returns the exact same workspace
    resp2 = await client.post(
        "/api/v1/auth/firebase",
        json={"id_token": "fake-valid-firebase-id-token-123456"},
    )
    assert resp2.status_code == 200
    assert resp2.json()["workspace"]["id"] == body1["workspace"]["id"]


@pytest.mark.asyncio
async def test_refresh_token_rotation_and_logout_revocation(client: AsyncClient) -> None:
    reg = await register_user(client, "rotate@example.com", "Rotate User")
    refresh_1 = reg["refresh_token"]
    access_1 = reg["access_token"]

    # 1. Rotate refresh token -> succeeds and issues a new token
    rot = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_1})
    assert rot.status_code == 200, rot.text
    refresh_2 = rot.json()["refresh_token"]
    access_2 = rot.json()["access_token"]
    assert refresh_2 != refresh_1

    # 2. Reusing the old rotated refresh token MUST be rejected
    reuse = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_1})
    assert reuse.status_code == 401

    # 3. Logout with active refresh token revokes it
    out = await client.post(
        "/api/v1/auth/logout",
        headers=auth_headers(access_2),
        json={"refresh_token": refresh_2},
    )
    assert out.status_code == 200
    assert out.json()["revoked_count"] == 1

    # 4. Revoked refresh token cannot be used to refresh
    after_logout = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_2})
    assert after_logout.status_code == 401

    # 5. Logout without body revokes all active tokens for that user/workspace
    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "rotate@example.com", "password": "StrongPass123!"},
    )
    assert login.status_code == 200
    refresh_3 = login.json()["refresh_token"]
    out_all = await client.post("/api/v1/auth/logout", headers=auth_headers(access_1))
    assert out_all.status_code == 200
    assert out_all.json()["revoked_count"] >= 1
    assert (await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_3})).status_code == 401


@pytest.mark.asyncio
async def test_auth_rate_limiting_returns_429(
    client: AsyncClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core import rate_limit
    from app.core.config import Settings

    strict_settings = Settings(auth_rate_limit_max_requests=3, auth_rate_limit_window_seconds=60)
    monkeypatch.setattr(rate_limit, "get_settings", lambda: strict_settings)

    for _ in range(3):
        resp = await client.post(
            "/api/v1/auth/login",
            json={"email": "nobody@example.com", "password": "wrong"},
        )
        assert resp.status_code == 401

    blocked = await client.post(
        "/api/v1/auth/login",
        json={"email": "nobody@example.com", "password": "wrong"},
    )
    assert blocked.status_code == 429
    assert "Retry-After" in blocked.headers


def test_production_config_rejects_insecure_secrets_and_sqlite() -> None:
    from pydantic import ValidationError
    from app.core.config import Settings

    # Default / weak secret rejected in production
    with pytest.raises(ValidationError):
        Settings(
            app_env="production",
            secret_key="dev-only-change-me-in-production-min-32-chars",
            database_url="postgresql+asyncpg://u:p@localhost:5432/db",
            cors_origins="https://app.creatored.com",
        )

    # SQLite rejected in production
    with pytest.raises(ValidationError):
        Settings(
            app_env="production",
            secret_key="a" * 40,
            database_url="sqlite+aiosqlite:///./local_dev.db",
            cors_origins="https://app.creatored.com",
        )

    # Valid production config passes
    valid = Settings(
        app_env="production",
        secret_key="x" * 40,
        database_url="postgresql+asyncpg://u:p@db.internal:5432/contentagent",
        cors_origins="https://app.creatored.com",
    )
    assert valid.app_env == "production"
