import csv
import io
from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.social import SocialAnalyticsEntry
from app.schemas.analytics import (
    AnalyticsOverviewResponse,
    CSVPreviewResponse,
    CSVPreviewRow,
    CSVRowError,
    EngagementFormulaDoc,
    FormatBreakdownItem,
)

CSV_TEMPLATE_COLUMNS = [
    "post_title",
    "content_type",
    "published_at",
    "post_url",
    "follower_count_at_observation",
    "views",
    "reach",
    "impressions",
    "likes",
    "comments",
    "shares",
    "saves",
]

VALID_CONTENT_TYPES = {"reel", "carousel", "post", "story", "video"}

ENGAGEMENT_FORMULA_DOC = EngagementFormulaDoc(
    by_reach="((likes + comments + shares + saves) / reach) * 100 — calculated only when reach > 0 and at least one interaction metric is provided.",
    by_followers="((likes + comments + shares + saves) / follower_count_at_observation) * 100 — calculated only when follower count > 0 and at least one interaction metric is provided.",
    missing_data_policy="Missing or blank metrics remain null (Unavailable) and are never fabricated as zero.",
)


def compute_engagement_rates(
    *,
    likes: int | None,
    comments: int | None,
    shares: int | None,
    saves: int | None,
    reach: int | None,
    follower_count: int | None,
) -> tuple[float | None, float | None]:
    """Deterministically compute engagement rates without fabricating missing metrics."""
    interactions = [m for m in (likes, comments, shares, saves) if m is not None]
    if not interactions:
        return None, None

    total_interactions = sum(interactions)
    er_reach = round((total_interactions / reach) * 100, 2) if reach and reach > 0 else None
    er_followers = (
        round((total_interactions / follower_count) * 100, 2)
        if follower_count and follower_count > 0
        else None
    )
    return er_reach, er_followers


def generate_csv_template() -> str:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(CSV_TEMPLATE_COLUMNS)
    writer.writerow(
        [
            "How On-Device AI Chips Work Explained Simply",
            "reel",
            "2026-12-05T10:30:00Z",
            "https://instagram.com/reel/example1",
            "42500",
            "68400",
            "54200",
            "71900",
            "4120",
            "185",
            "640",
            "980",
        ]
    )
    writer.writerow(
        [
            "5 Practical AI Workflows for Students",
            "carousel",
            "2026-12-08T14:00:00Z",
            "https://instagram.com/p/example2",
            "42900",
            "",
            "29100",
            "34500",
            "1950",
            "92",
            "310",
            "740",
        ]
    )
    return output.getvalue()


def _parse_optional_int(raw: str | None, field: str, row_num: int) -> tuple[int | None, CSVRowError | None]:
    if raw is None or raw.strip() == "":
        return None, None
    cleaned = raw.strip().replace(",", "")
    try:
        value = int(cleaned)
    except ValueError:
        return None, CSVRowError(
            row_number=row_num,
            field=field,
            message=f"Expected a non-negative integer, got '{raw}'.",
        )
    if value < 0:
        return None, CSVRowError(
            row_number=row_num,
            field=field,
            message=f"Value for '{field}' cannot be negative.",
        )
    return value, None


def _parse_optional_datetime(raw: str | None, row_num: int) -> tuple[datetime | None, CSVRowError | None]:
    if raw is None or raw.strip() == "":
        return None, None
    text = raw.strip()
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%m/%d/%Y"):
            try:
                dt = datetime.strptime(raw.strip(), fmt)
                break
            except ValueError:
                continue
        else:
            return None, CSVRowError(
                row_number=row_num,
                field="published_at",
                message=f"Invalid date/datetime format '{raw}'. Use ISO-8601 (e.g. 2026-12-05 or 2026-12-05T10:30:00Z).",
            )
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=UTC)
    return dt, None


def parse_and_validate_csv(
    csv_text: str,
    column_mapping: dict[str, str] | None = None,
) -> tuple[CSVPreviewResponse, list[dict[str, Any]]]:
    """Parse and validate uploaded Instagram analytics CSV."""
    reader = csv.DictReader(io.StringIO(csv_text.lstrip("\ufeff")))
    detected_columns = [c.strip() for c in (reader.fieldnames or []) if c]
    if not detected_columns:
        return (
            CSVPreviewResponse(
                detected_columns=[],
                total_rows=0,
                valid_rows_count=0,
                invalid_rows_count=0,
                errors=[CSVRowError(row_number=1, field="header", message="CSV header row is missing.")],
                preview_rows=[],
            ),
            [],
        )

    mapping = column_mapping or {}

    def get_val(row: dict[str, Any], canonical: str) -> str | None:
        mapped_col = mapping.get(canonical, canonical)
        if mapped_col in row:
            return row[mapped_col]
        # Case-insensitive fallback
        lower_map = {k.strip().lower(): v for k, v in row.items() if k}
        return lower_map.get(mapped_col.lower())

    errors: list[CSVRowError] = []
    preview_rows: list[CSVPreviewRow] = []
    valid_records: list[dict[str, Any]] = []
    total_rows = 0

    for idx, row in enumerate(reader, start=2):
        # Skip completely empty trailing lines
        if all((v is None or str(v).strip() == "") for v in row.values()):
            continue
        total_rows += 1
        row_errors: list[CSVRowError] = []

        post_title = (get_val(row, "post_title") or "").strip()
        if not post_title:
            row_errors.append(
                CSVRowError(row_number=idx, field="post_title", message="post_title is required.")
            )

        raw_type = (get_val(row, "content_type") or "reel").strip().lower()
        if raw_type not in VALID_CONTENT_TYPES:
            row_errors.append(
                CSVRowError(
                    row_number=idx,
                    field="content_type",
                    message=f"Unsupported content_type '{raw_type}'. Allowed: {', '.join(sorted(VALID_CONTENT_TYPES))}.",
                )
            )

        published_at, dt_err = _parse_optional_datetime(get_val(row, "published_at"), idx)
        if dt_err:
            row_errors.append(dt_err)

        int_fields = [
            "follower_count_at_observation",
            "views",
            "reach",
            "impressions",
            "likes",
            "comments",
            "shares",
            "saves",
        ]
        parsed_ints: dict[str, int | None] = {}
        for field_name in int_fields:
            val, err = _parse_optional_int(get_val(row, field_name), field_name, idx)
            if err:
                row_errors.append(err)
            parsed_ints[field_name] = val

        if row_errors:
            errors.extend(row_errors)
            continue

        er_reach, er_followers = compute_engagement_rates(
            likes=parsed_ints["likes"],
            comments=parsed_ints["comments"],
            shares=parsed_ints["shares"],
            saves=parsed_ints["saves"],
            reach=parsed_ints["reach"],
            follower_count=parsed_ints["follower_count_at_observation"],
        )

        record = {
            "post_title": post_title,
            "content_type": raw_type,
            "post_url": (get_val(row, "post_url") or "").strip() or None,
            "published_at": published_at,
            **parsed_ints,
            "engagement_rate_by_reach": er_reach,
            "engagement_rate_by_followers": er_followers,
        }
        valid_records.append(record)
        if len(preview_rows) < 25:
            preview_rows.append(
                CSVPreviewRow(
                    row_number=idx,
                    post_title=post_title,
                    content_type=raw_type,
                    published_at=published_at,
                    follower_count_at_observation=parsed_ints["follower_count_at_observation"],
                    views=parsed_ints["views"],
                    reach=parsed_ints["reach"],
                    impressions=parsed_ints["impressions"],
                    likes=parsed_ints["likes"],
                    comments=parsed_ints["comments"],
                    shares=parsed_ints["shares"],
                    saves=parsed_ints["saves"],
                    engagement_rate_by_reach=er_reach,
                    engagement_rate_by_followers=er_followers,
                )
            )

    invalid_row_numbers = {e.row_number for e in errors}
    return (
        CSVPreviewResponse(
            detected_columns=detected_columns,
            total_rows=total_rows,
            valid_rows_count=len(valid_records),
            invalid_rows_count=len(invalid_row_numbers),
            errors=errors,
            preview_rows=preview_rows,
        ),
        valid_records,
    )


async def seed_demo_analytics(db: AsyncSession, workspace_id: UUID) -> int:
    """Insert clearly labeled synthetic demo records for onboarding/evaluation."""
    await db.execute(
        delete(SocialAnalyticsEntry).where(
            SocialAnalyticsEntry.workspace_id == workspace_id,
            SocialAnalyticsEntry.is_demo.is_(True),
        )
    )

    now = datetime.now(UTC)
    synthetic_posts = [
        ("SYNTHETIC DEMO: Explaining Local AI Hardware in 60 Seconds", "reel", 12, 48200, 91200, 74500, 98400, 6210, 294, 1140, 1890),
        ("SYNTHETIC DEMO: 3 Free AI Tools Replacing Paid Subscriptions", "reel", 9, 48950, 124500, 98300, 131000, 8940, 412, 1850, 3120),
        ("SYNTHETIC DEMO: Why Most Prompt Engineering Guides Fail", "carousel", 7, 49300, None, 38400, 46200, 2810, 145, 520, 1420),
        ("SYNTHETIC DEMO: Breakdown of Multimodal AI Agents", "reel", 4, 50100, 76800, 61900, 82300, 4950, 210, 890, 1510),
        ("SYNTHETIC DEMO: My Creator Desk & Recording Setup", "post", 2, 50450, None, 24100, 29800, 1620, 88, 190, 430),
    ]

    for title, ctype, days_ago, followers, views, reach, impressions, likes, comments, shares, saves in synthetic_posts:
        er_reach, er_followers = compute_engagement_rates(
            likes=likes,
            comments=comments,
            shares=shares,
            saves=saves,
            reach=reach,
            follower_count=followers,
        )
        db.add(
            SocialAnalyticsEntry(
                workspace_id=workspace_id,
                platform="instagram",
                source_type="demo",
                is_demo=True,
                post_title=title,
                content_type=ctype,
                published_at=now - timedelta(days=days_ago),
                observed_at=now,
                follower_count_at_observation=followers,
                views=views,
                reach=reach,
                impressions=impressions,
                likes=likes,
                comments=comments,
                shares=shares,
                saves=saves,
                engagement_rate_by_reach=er_reach,
                engagement_rate_by_followers=er_followers,
                raw_metadata={"synthetic_demo": True, "notice": "Synthetic sample dataset for Demo Mode"},
            )
        )
    await db.commit()
    return len(synthetic_posts)


async def clear_demo_analytics(db: AsyncSession, workspace_id: UUID) -> None:
    await db.execute(
        delete(SocialAnalyticsEntry).where(
            SocialAnalyticsEntry.workspace_id == workspace_id,
            SocialAnalyticsEntry.is_demo.is_(True),
        )
    )
    await db.commit()


async def build_analytics_overview(
    db: AsyncSession,
    workspace_id: UUID,
    include_demo: bool,
) -> AnalyticsOverviewResponse:
    stmt = select(SocialAnalyticsEntry).where(SocialAnalyticsEntry.workspace_id == workspace_id)
    if not include_demo:
        stmt = stmt.where(SocialAnalyticsEntry.is_demo.is_(False))
    else:
        stmt = stmt.where(SocialAnalyticsEntry.is_demo.is_(True))

    stmt = stmt.order_by(SocialAnalyticsEntry.published_at.desc(), SocialAnalyticsEntry.observed_at.desc())
    entries = list((await db.execute(stmt)).scalars().all())

    if not entries:
        return AnalyticsOverviewResponse(
            is_demo_mode=include_demo,
            data_provenance=[],
            total_posts=0,
            latest_follower_count=None,
            total_views=None,
            total_reach=None,
            avg_engagement_rate_by_reach=None,
            avg_engagement_rate_by_followers=None,
            last_observed_at=None,
            formulas=ENGAGEMENT_FORMULA_DOC,
            format_breakdown=[],
        )

    provenance = sorted({e.source_type for e in entries})
    follower_vals = [e.follower_count_at_observation for e in entries if e.follower_count_at_observation is not None]
    view_vals = [e.views for e in entries if e.views is not None]
    reach_vals = [e.reach for e in entries if e.reach is not None]
    er_reach_vals = [e.engagement_rate_by_reach for e in entries if e.engagement_rate_by_reach is not None]
    er_foll_vals = [e.engagement_rate_by_followers for e in entries if e.engagement_rate_by_followers is not None]

    by_format: dict[str, list[SocialAnalyticsEntry]] = {}
    for entry in entries:
        by_format.setdefault(entry.content_type, []).append(entry)

    breakdown: list[FormatBreakdownItem] = []
    for ctype, group in sorted(by_format.items()):
        g_reach = [g.reach for g in group if g.reach is not None]
        g_views = [g.views for g in group if g.views is not None]
        g_er = [g.engagement_rate_by_reach for g in group if g.engagement_rate_by_reach is not None]
        breakdown.append(
            FormatBreakdownItem(
                content_type=ctype,
                post_count=len(group),
                avg_reach=round(sum(g_reach) / len(g_reach), 1) if g_reach else None,
                avg_views=round(sum(g_views) / len(g_views), 1) if g_views else None,
                avg_engagement_rate_by_reach=round(sum(g_er) / len(g_er), 2) if g_er else None,
            )
        )

    return AnalyticsOverviewResponse(
        is_demo_mode=include_demo,
        data_provenance=provenance,
        total_posts=len(entries),
        latest_follower_count=follower_vals[0] if follower_vals else None,
        total_views=sum(view_vals) if view_vals else None,
        total_reach=sum(reach_vals) if reach_vals else None,
        avg_engagement_rate_by_reach=(
            round(sum(er_reach_vals) / len(er_reach_vals), 2) if er_reach_vals else None
        ),
        avg_engagement_rate_by_followers=(
            round(sum(er_foll_vals) / len(er_foll_vals), 2) if er_foll_vals else None
        ),
        last_observed_at=max(e.observed_at for e in entries),
        formulas=ENGAGEMENT_FORMULA_DOC,
        format_breakdown=breakdown,
    )
