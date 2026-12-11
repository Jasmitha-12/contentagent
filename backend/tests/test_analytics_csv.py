import pytest
from httpx import AsyncClient

from app.services.analytics_service import compute_engagement_rates
from tests.conftest import auth_headers, register_user


def test_engagement_rate_formulas_and_missing_data_policy() -> None:
    # (100 + 20 + 10 + 20) / 1000 * 100 = 15.0%
    er_reach, er_followers = compute_engagement_rates(
        likes=100,
        comments=20,
        shares=10,
        saves=20,
        reach=1000,
        follower_count=5000,
    )
    assert er_reach == 15.0
    assert er_followers == 3.0

    # Missing reach or zero followers returns None (never fabricated)
    er_reach_none, er_followers_none = compute_engagement_rates(
        likes=50,
        comments=None,
        shares=None,
        saves=None,
        reach=None,
        follower_count=0,
    )
    assert er_reach_none is None
    assert er_followers_none is None


@pytest.mark.asyncio
async def test_csv_template_preview_validation_commit_and_demo_mode(client: AsyncClient) -> None:
    reg = await register_user(client, "analytics@example.com", "Analytics Creator")
    headers = auth_headers(reg["access_token"])

    # Meta OAuth is disabled by default
    oauth_resp = await client.get("/api/v1/integrations/instagram/connect", headers=headers)
    assert oauth_resp.status_code == 501

    # Template download works
    tpl = await client.get("/api/v1/analytics/template")
    assert tpl.status_code == 200
    assert "post_title,content_type,published_at" in tpl.text

    # CSV with 1 valid row and 2 invalid rows (missing title & negative likes)
    csv_payload = (
        "post_title,content_type,published_at,follower_count_at_observation,views,reach,likes,comments,shares,saves\n"
        "AI Hardware Reel,reel,2026-12-05T10:00:00Z,20000,50000,40000,2000,100,200,300\n"
        ",reel,2026-12-06T10:00:00Z,20000,1000,1000,50,2,1,1\n"
        "Bad Likes Post,post,2026-12-07T10:00:00Z,20000,1000,1000,-5,2,1,1\n"
    )
    preview = await client.post(
        "/api/v1/analytics/import/preview",
        headers=headers,
        files={"file": ("sample.csv", csv_payload.encode("utf-8"), "text/csv")},
    )
    assert preview.status_code == 200
    pdata = preview.json()
    assert pdata["total_rows"] == 3
    assert pdata["valid_rows_count"] == 1
    assert pdata["invalid_rows_count"] == 2
    assert len(pdata["errors"]) == 2
    assert pdata["preview_rows"][0]["engagement_rate_by_reach"] == 6.5

    # Commit valid rows
    commit = await client.post(
        "/api/v1/analytics/import/commit",
        headers=headers,
        files={"file": ("sample.csv", csv_payload.encode("utf-8"), "text/csv")},
    )
    assert commit.status_code == 200
    assert commit.json()["imported_count"] == 1
    assert commit.json()["skipped_count"] == 2

    # Overview reflects real data
    ov = await client.get("/api/v1/analytics/overview", headers=headers)
    assert ov.status_code == 200
    assert ov.json()["total_posts"] == 1
    assert ov.json()["is_demo_mode"] is False
    assert ov.json()["avg_engagement_rate_by_reach"] == 6.5

    # Enable Synthetic Demo Mode -> isolated from real CSV rows
    demo_on = await client.post(
        "/api/v1/analytics/demo-mode",
        headers=headers,
        json={"enabled": True},
    )
    assert demo_on.status_code == 200
    assert demo_on.json()["synthetic_records_count"] == 5

    ov_demo = await client.get("/api/v1/analytics/overview", headers=headers)
    assert ov_demo.status_code == 200
    assert ov_demo.json()["is_demo_mode"] is True
    assert ov_demo.json()["total_posts"] == 5

    # Disable Demo Mode -> real CSV data still intact
    demo_off = await client.post(
        "/api/v1/analytics/demo-mode",
        headers=headers,
        json={"enabled": False},
    )
    assert demo_off.status_code == 200
    ov_real_again = await client.get("/api/v1/analytics/overview", headers=headers)
    assert ov_real_again.json()["is_demo_mode"] is False
    assert ov_real_again.json()["total_posts"] == 1
