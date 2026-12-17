"""Sliding-window rate limiter for authentication endpoints."""

from __future__ import annotations

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

from app.core.config import get_settings

_REQUEST_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def reset_rate_limiter() -> None:
    """Clear in-memory rate limit buckets (used in tests)."""
    _REQUEST_BUCKETS.clear()


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    host = forwarded or (request.client.host if request.client else "unknown")
    return f"{host}:{request.url.path}"


def check_auth_rate_limit(request: Request) -> None:
    """Enforce sliding-window rate limits on auth endpoints."""
    settings = get_settings()
    max_requests = max(1, settings.auth_rate_limit_max_requests)
    window_seconds = max(1, settings.auth_rate_limit_window_seconds)

    now = time.monotonic()
    cutoff = now - window_seconds
    key = _client_key(request)
    bucket = _REQUEST_BUCKETS[key]

    while bucket and bucket[0] <= cutoff:
        bucket.popleft()

    if len(bucket) >= max_requests:
        retry_after = max(1, int(window_seconds - (now - bucket[0])))
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many authentication attempts. Please wait and try again.",
            headers={"Retry-After": str(retry_after)},
        )

    bucket.append(now)
