from celery import Celery

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery(
    "creator_intelligence_os",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    worker_prefetch_multiplier=1,
    task_acks_late=True,
    task_time_limit=300,
    task_soft_time_limit=240,
)


@celery_app.task(name="app.workers.health_ping")
def health_ping() -> dict[str, str]:
    """Phase 1 worker readiness task. Research/intelligence tasks are added in Phase 2+."""
    return {"status": "ok", "phase": "1"}
