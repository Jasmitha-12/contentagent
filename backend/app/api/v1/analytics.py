import html
import json
import re
from datetime import UTC, datetime
from uuid import UUID

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import PlainTextResponse
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import TenantContext, get_tenant_context
from app.models.identity import Workspace
from app.models.social import SocialAccount, SocialAnalyticsEntry
from app.schemas.analytics import (
    AnalyticsEntryOut,
    AnalyticsOverviewResponse,
    CSVCommitResponse,
    CSVPreviewResponse,
    DemoModeToggleRequest,
    IntegrationStatusOut,
    ManualAnalyticsCreate,
)
from app.services.analytics_service import (
    build_analytics_overview,
    clear_demo_analytics,
    compute_engagement_rates,
    generate_csv_template,
    parse_and_validate_csv,
    seed_demo_analytics,
)

router = APIRouter(tags=["analytics_and_integrations"])


@router.get("/integrations", response_model=list[IntegrationStatusOut])
async def list_integrations(
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> list[IntegrationStatusOut]:
    settings = get_settings()
    ig_account = (
        await db.execute(
            select(SocialAccount).where(
                SocialAccount.workspace_id == ctx.workspace.id,
                SocialAccount.provider == "instagram",
            )
        )
    ).scalar_one_or_none()

    meta_ready = bool(
        settings.feature_meta_oauth_enabled and settings.meta_app_id and settings.meta_app_secret
    )
    if ig_account and ig_account.connection_status == "connected" and meta_ready:
        ig_status = "connected"
    elif meta_ready:
        ig_status = "disconnected"
    else:
        ig_status = "disabled"

    return [
        IntegrationStatusOut(
            provider="instagram",
            display_name="Instagram (Meta Graph API)",
            status=ig_status,
            enabled=meta_ready,
            supports_csv_import=True,
            supports_manual_entry=True,
            description=(
                "Modular Meta OAuth integration is disabled by default until Meta app credentials "
                "and Business/Creator permissions are configured. Use CSV Import, Manual Entry, or "
                "clearly labeled Demo Mode in Phase 1."
            ),
            required_permissions=[
                "instagram_basic",
                "instagram_manage_insights",
                "pages_show_list",
            ],
            last_synced_at=ig_account.last_synced_at if ig_account else None,
        )
    ]


_OG_TITLE_RE = re.compile(
    r'<meta[^>]+(?:property=["\']og:title["\'][^>]+content=["\']([^"\']*)["\']'
    r'|content=["\']([^"\']*)["\'][^>]+property=["\']og:title["\'])',
    re.IGNORECASE,
)
_OG_URL_RE = re.compile(
    r'<meta[^>]+(?:property=["\']og:url["\'][^>]+content=["\']([^"\']*)["\']'
    r'|content=["\']([^"\']*)["\'][^>]+property=["\']og:url["\'])',
    re.IGNORECASE,
)
_CANONICAL_RE = re.compile(
    r'<link[^>]+(?:rel=["\']canonical["\'][^>]+href=["\']([^"\']*)["\']'
    r'|href=["\']([^"\']*)["\'][^>]+rel=["\']canonical["\'])',
    re.IGNORECASE,
)
_YOUTUBE_HANDLE_RE = re.compile(r"^(?![.-])[A-Za-z0-9._-]{3,30}(?<![.-])$")


def _first_match(pattern: re.Pattern[str], text: str) -> str | None:
    match = pattern.search(text)
    if not match:
        return None
    raw = match.group(1) if match.group(1) is not None else match.group(2)
    return html.unescape(raw).strip() if raw else None


@router.get("/integrations/instagram/verify-handle")
async def verify_instagram_handle(
    handle: str = Query(..., min_length=1, max_length=64),
    ctx: TenantContext = Depends(get_tenant_context),
) -> dict[str, object]:
    """Validate Instagram handle format and check public profile existence via Open Graph metadata."""
    _ = ctx
    cleaned = handle.strip().lstrip("@")
    if (
        not re.match(r"^[A-Za-z0-9._]{1,30}$", cleaned)
        or cleaned.startswith(".")
        or cleaned.endswith(".")
        or ".." in cleaned
    ):
        return {
            "handle": cleaned,
            "valid_format": False,
            "verified": False,
            "status": "invalid_format",
            "profile_url": None,
            "display_name": None,
            "message": (
                "Invalid Instagram handle. Use 1–30 letters, numbers, periods, or underscores "
                "(cannot start/end with a period or contain consecutive periods)."
            ),
        }

    profile_url = f"https://www.instagram.com/{cleaned}/"
    try:
        async with httpx.AsyncClient(
            timeout=8.0,
            follow_redirects=True,
            headers={
                "User-Agent": "Creatored/1.0",
                "Accept-Language": "en-US,en;q=0.9",
            },
        ) as http_client:
            resp = await http_client.get(profile_url)

        final_url = str(resp.url).lower()
        if resp.status_code == 404:
            return {
                "handle": cleaned,
                "valid_format": True,
                "verified": False,
                "status": "not_found",
                "profile_url": profile_url,
                "display_name": None,
                "message": f"Couldn't find @{cleaned} on Instagram. Please check the username and try again.",
            }

        if resp.status_code in (403, 429) or "/accounts/login" in final_url:
            return {
                "handle": cleaned,
                "valid_format": True,
                "verified": False,
                "status": "rate_limited",
                "profile_url": profile_url,
                "display_name": None,
                "message": (
                    f"Instagram temporarily rate-limited verification for @{cleaned}. "
                    "Please try again in a moment."
                ),
            }

        if resp.status_code == 200:
            body_head = resp.text[:40000]
            body_lower = body_head.lower()
            if (
                "page isn't available" in body_lower
                or "sorry, this page isn&#039;t available" in body_lower
            ):
                return {
                    "handle": cleaned,
                    "valid_format": True,
                    "verified": False,
                    "status": "not_found",
                    "profile_url": profile_url,
                    "display_name": None,
                    "message": f"Couldn't find @{cleaned} on Instagram. Please check the username and try again.",
                }

            og_title = _first_match(_OG_TITLE_RE, body_head)
            og_url = _first_match(_OG_URL_RE, body_head)
            handle_lower = cleaned.lower()

            title_matches = bool(og_title and f"(@{handle_lower})" in og_title.lower())
            url_matches = bool(og_url and f"instagram.com/{handle_lower}" in og_url.lower())

            if title_matches or url_matches:
                display_name = None
                if og_title and " (@" in og_title:
                    candidate = og_title.split(" (@", 1)[0].strip()
                    if candidate and candidate.lower() != handle_lower:
                        display_name = candidate
                label = f"{display_name} (@{cleaned})" if display_name else f"@{cleaned}"
                return {
                    "handle": cleaned,
                    "valid_format": True,
                    "verified": True,
                    "status": "verified_public",
                    "profile_url": profile_url,
                    "display_name": display_name,
                    "message": f"Verified Instagram profile: {label}.",
                }

            return {
                "handle": cleaned,
                "valid_format": True,
                "verified": False,
                "status": "not_found",
                "profile_url": profile_url,
                "display_name": None,
                "message": f"Couldn't find @{cleaned} on Instagram. Please check the username and try again.",
            }

        return {
            "handle": cleaned,
            "valid_format": True,
            "verified": False,
            "status": "rate_limited",
            "profile_url": profile_url,
            "display_name": None,
            "message": (
                f"Instagram returned HTTP {resp.status_code} while verifying @{cleaned}. "
                "Please try again in a moment."
            ),
        }
    except Exception:
        return {
            "handle": cleaned,
            "valid_format": True,
            "verified": False,
            "status": "network_unavailable",
            "profile_url": profile_url,
            "display_name": None,
            "message": (
                f"Could not reach Instagram right now to verify @{cleaned}. "
                "Check your connection and try again."
            ),
        }


@router.get("/integrations/youtube/verify-handle")
async def verify_youtube_handle(
    handle: str = Query(..., min_length=1, max_length=64),
    ctx: TenantContext = Depends(get_tenant_context),
) -> dict[str, object]:
    """Validate YouTube handle format and check public channel existence."""
    _ = ctx
    cleaned = handle.strip().lstrip("@")
    if not _YOUTUBE_HANDLE_RE.match(cleaned):
        return {
            "handle": cleaned,
            "valid_format": False,
            "verified": False,
            "status": "invalid_format",
            "profile_url": None,
            "display_name": None,
            "message": (
                "Invalid YouTube handle. Use 3–30 letters, numbers, periods, hyphens, or "
                "underscores (cannot start or end with a period or hyphen)."
            ),
        }

    profile_url = f"https://www.youtube.com/@{cleaned}"
    try:
        async with httpx.AsyncClient(
            timeout=8.0,
            follow_redirects=True,
            headers={
                "User-Agent": (
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
                ),
                "Accept-Language": "en-US,en;q=0.9",
            },
        ) as http_client:
            resp = await http_client.get(profile_url)

        if resp.status_code == 404:
            return {
                "handle": cleaned,
                "valid_format": True,
                "verified": False,
                "status": "not_found",
                "profile_url": profile_url,
                "display_name": None,
                "message": f"Couldn't find @{cleaned} on YouTube. Please check the handle and try again.",
            }

        if resp.status_code in (403, 429):
            return {
                "handle": cleaned,
                "valid_format": True,
                "verified": False,
                "status": "rate_limited",
                "profile_url": profile_url,
                "display_name": None,
                "message": (
                    f"YouTube temporarily rate-limited verification for @{cleaned}. "
                    "Please try again in a moment."
                ),
            }

        if resp.status_code == 200:
            body_text = resp.text
            og_title = _first_match(_OG_TITLE_RE, body_text)
            canonical = _first_match(_CANONICAL_RE, body_text)

            has_channel_meta = bool(
                (og_title and og_title.lower() not in {"youtube", "404 not found"})
                and (
                    not canonical
                    or "/channel/" in canonical.lower()
                    or f"/@{cleaned.lower()}" in canonical.lower()
                )
            )

            if has_channel_meta:
                label = f"{og_title} (@{cleaned})" if og_title else f"@{cleaned}"
                return {
                    "handle": cleaned,
                    "valid_format": True,
                    "verified": True,
                    "status": "verified_public",
                    "profile_url": profile_url,
                    "display_name": og_title,
                    "message": f"Verified YouTube channel: {label}.",
                }

            return {
                "handle": cleaned,
                "valid_format": True,
                "verified": False,
                "status": "not_found",
                "profile_url": profile_url,
                "display_name": None,
                "message": f"Couldn't find @{cleaned} on YouTube. Please check the handle and try again.",
            }

        return {
            "handle": cleaned,
            "valid_format": True,
            "verified": False,
            "status": "rate_limited",
            "profile_url": profile_url,
            "display_name": None,
            "message": (
                f"YouTube returned HTTP {resp.status_code} while verifying @{cleaned}. "
                "Please try again in a moment."
            ),
        }
    except Exception:
        return {
            "handle": cleaned,
            "valid_format": True,
            "verified": False,
            "status": "network_unavailable",
            "profile_url": profile_url,
            "display_name": None,
            "message": (
                f"Could not reach YouTube right now to verify @{cleaned}. "
                "Check your connection and try again."
            ),
        }


@router.get("/integrations/instagram/connect")
async def instagram_oauth_connect(
    ctx: TenantContext = Depends(get_tenant_context),
) -> dict[str, str]:
    settings = get_settings()
    if not settings.feature_meta_oauth_enabled or not settings.meta_app_id:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=(
                "Meta OAuth is disabled by default in Phase 1 until verified Meta App credentials "
                "and approved permissions are configured. Use CSV import or manual analytics entry."
            ),
        )
    auth_url = (
        f"https://www.facebook.com/v20.0/dialog/oauth"
        f"?client_id={settings.meta_app_id}"
        f"&redirect_uri={settings.meta_redirect_uri}"
        f"&scope=instagram_basic,instagram_manage_insights,pages_show_list"
        f"&state={ctx.workspace.id}"
    )
    return {"authorization_url": auth_url, "status": "ready"}


@router.get("/integrations/instagram/callback")
async def instagram_oauth_callback() -> dict[str, str]:
    settings = get_settings()
    if not settings.feature_meta_oauth_enabled or not settings.meta_app_secret:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Meta OAuth is disabled by default until app credentials are configured.",
        )
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Meta OAuth token exchange requires verified Meta app review credentials.",
    )


@router.delete("/integrations/{provider}")
async def disconnect_integration(
    provider: str,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    await db.execute(
        delete(SocialAccount).where(
            SocialAccount.workspace_id == ctx.workspace.id,
            SocialAccount.provider == provider.lower(),
        )
    )
    await db.commit()
    return {"provider": provider.lower(), "status": "disconnected"}


@router.get("/analytics/template", response_class=PlainTextResponse)
async def download_csv_template() -> PlainTextResponse:
    csv_body = generate_csv_template()
    return PlainTextResponse(
        content=csv_body,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="instagram_analytics_template.csv"'},
    )


def _parse_mapping(column_mapping: str | None) -> dict[str, str] | None:
    if not column_mapping:
        return None
    try:
        parsed = json.loads(column_mapping)
        if not isinstance(parsed, dict):
            raise ValueError("column_mapping must be a JSON object.")
        return {str(k): str(v) for k, v in parsed.items()}
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid column_mapping JSON: {exc}",
        ) from exc


@router.post("/analytics/import/preview", response_model=CSVPreviewResponse)
async def preview_csv_import(
    file: UploadFile = File(...),
    column_mapping: str | None = Form(default=None),
    ctx: TenantContext = Depends(get_tenant_context),
) -> CSVPreviewResponse:
    _ = ctx
    raw_bytes = await file.read()
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="CSV file exceeds the 5 MB Phase 1 limit.",
        )
    try:
        csv_text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file must be UTF-8 encoded.",
        ) from exc

    preview, _ = parse_and_validate_csv(csv_text, _parse_mapping(column_mapping))
    return preview


@router.post("/analytics/import/commit", response_model=CSVCommitResponse)
async def commit_csv_import(
    file: UploadFile = File(...),
    column_mapping: str | None = Form(default=None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> CSVCommitResponse:
    raw_bytes = await file.read()
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="CSV file exceeds the 5 MB Phase 1 limit.",
        )
    try:
        csv_text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file must be UTF-8 encoded.",
        ) from exc

    preview, valid_records = parse_and_validate_csv(csv_text, _parse_mapping(column_mapping))
    now = datetime.now(UTC)
    for rec in valid_records:
        db.add(
            SocialAnalyticsEntry(
                workspace_id=ctx.workspace.id,
                platform="instagram",
                source_type="csv_import",
                is_demo=False,
                observed_at=now,
                raw_metadata={"filename": file.filename or "upload.csv"},
                **rec,
            )
        )
    await db.commit()
    return CSVCommitResponse(
        imported_count=len(valid_records),
        skipped_count=preview.invalid_rows_count,
        errors=preview.errors,
    )


@router.post(
    "/analytics/manual",
    response_model=AnalyticsEntryOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_manual_analytics(
    payload: ManualAnalyticsCreate,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> AnalyticsEntryOut:
    er_reach, er_followers = compute_engagement_rates(
        likes=payload.likes,
        comments=payload.comments,
        shares=payload.shares,
        saves=payload.saves,
        reach=payload.reach,
        follower_count=payload.follower_count_at_observation,
    )
    entry = SocialAnalyticsEntry(
        workspace_id=ctx.workspace.id,
        platform="instagram",
        source_type="manual_entry",
        is_demo=False,
        post_title=payload.post_title.strip(),
        content_type=payload.content_type,
        post_url=payload.post_url,
        published_at=payload.published_at,
        observed_at=payload.observed_at or datetime.now(UTC),
        follower_count_at_observation=payload.follower_count_at_observation,
        views=payload.views,
        reach=payload.reach,
        impressions=payload.impressions,
        likes=payload.likes,
        comments=payload.comments,
        shares=payload.shares,
        saves=payload.saves,
        engagement_rate_by_reach=er_reach,
        engagement_rate_by_followers=er_followers,
        raw_metadata={"entry_method": "manual_form"},
    )
    db.add(entry)
    await db.commit()
    await db.refresh(entry)
    return AnalyticsEntryOut.model_validate(entry)


@router.delete("/analytics/entries/{entry_id}")
async def delete_analytics_entry(
    entry_id: UUID,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    entry = (
        await db.execute(
            select(SocialAnalyticsEntry).where(
                SocialAnalyticsEntry.id == entry_id,
                SocialAnalyticsEntry.workspace_id == ctx.workspace.id,
            )
        )
    ).scalar_one_or_none()
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Analytics entry not found in this workspace.",
        )
    await db.delete(entry)
    await db.commit()
    return {"status": "deleted", "entry_id": str(entry_id)}


@router.post("/analytics/demo-mode")
async def toggle_demo_mode(
    payload: DemoModeToggleRequest,
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, object]:
    settings = get_settings()
    if payload.enabled and not settings.enable_demo_mode:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo Mode is disabled on this environment.",
        )

    workspace = (
        await db.execute(select(Workspace).where(Workspace.id == ctx.workspace.id))
    ).scalar_one()
    workspace.demo_mode_enabled = payload.enabled
    await db.commit()

    seeded = 0
    if payload.enabled:
        seeded = await seed_demo_analytics(db, ctx.workspace.id)
    else:
        await clear_demo_analytics(db, ctx.workspace.id)

    return {
        "demo_mode_enabled": payload.enabled,
        "synthetic_records_count": seeded,
        "notice": (
            "Synthetic Demo Mode enabled. Sample records are isolated and visibly labeled."
            if payload.enabled
            else "Demo Mode disabled and synthetic records cleared."
        ),
    }


@router.get("/analytics/overview", response_model=AnalyticsOverviewResponse)
async def get_analytics_overview(
    include_demo: bool | None = Query(default=None),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> AnalyticsOverviewResponse:
    use_demo = ctx.workspace.demo_mode_enabled if include_demo is None else include_demo
    return await build_analytics_overview(db, ctx.workspace.id, include_demo=use_demo)


@router.get("/analytics/content", response_model=list[AnalyticsEntryOut])
async def list_analytics_content(
    include_demo: bool | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    ctx: TenantContext = Depends(get_tenant_context),
    db: AsyncSession = Depends(get_db),
) -> list[AnalyticsEntryOut]:
    use_demo = ctx.workspace.demo_mode_enabled if include_demo is None else include_demo
    stmt = (
        select(SocialAnalyticsEntry)
        .where(
            SocialAnalyticsEntry.workspace_id == ctx.workspace.id,
            SocialAnalyticsEntry.is_demo.is_(use_demo),
        )
        .order_by(SocialAnalyticsEntry.published_at.desc(), SocialAnalyticsEntry.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    entries = list((await db.execute(stmt)).scalars().all())
    return [AnalyticsEntryOut.model_validate(e) for e in entries]
