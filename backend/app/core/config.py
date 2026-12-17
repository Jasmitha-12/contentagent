from functools import lru_cache
from typing import Literal

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


_INSECURE_SECRET_MARKERS = ("change_me", "dev-only", "dev-local", "changeme", "secret")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Application
    app_name: str = "Creator Intelligence & Revenue OS"
    app_env: Literal["development", "staging", "production", "test"] = "development"
    app_debug: bool = True
    app_url: str = "http://localhost:3000"
    api_url: str = "http://localhost:8000"
    api_v1_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:3000"
    log_level: str = "INFO"

    # Security & Auth
    secret_key: str = Field(
        default="dev-only-change-me-in-production-min-32-chars",
        min_length=16,
    )
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 14
    token_encryption_key: str = ""
    firebase_project_id: str = ""

    # Database
    database_url: str = (
        "postgresql+asyncpg://contentagent:contentagent_dev_pass@localhost:5432/contentagent"
    )

    # Redis & Celery
    redis_url: str = "redis://localhost:6379/0"
    celery_broker_url: str = "redis://localhost:6379/1"
    celery_result_backend: str = "redis://localhost:6379/2"
    celery_general_concurrency: int = 2

    # AI / LLM (never hardcode API keys)
    llm_provider: Literal["gemini", "openai", "custom"] = "gemini"
    gemini_api_key: str = ""
    openai_api_key: str = ""
    llm_model: str = "gemini-2.5-flash"
    gemini_live_model: str = ""

    # Social Integrations (Meta OAuth disabled by default in Phase 1)
    feature_meta_oauth_enabled: bool = False
    meta_app_id: str = ""
    meta_app_secret: str = ""
    meta_redirect_uri: str = "http://localhost:8000/api/v1/integrations/instagram/callback"

    # Financial defaults (stored for Phase 6 consistency)
    default_currency: str = "INR"
    default_gst_rate: float = 18.0
    default_tax_mode: Literal["exclusive", "inclusive"] = "exclusive"

    # Demo mode
    enable_demo_mode: bool = True

    # Auth rate limiting (in-memory sliding window per client IP + route)
    auth_rate_limit_max_requests: int = 20
    auth_rate_limit_window_seconds: int = 60

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        if self.app_env in ("staging", "production"):
            lowered = self.secret_key.strip().lower()
            if len(self.secret_key.strip()) < 32 or any(m in lowered for m in _INSECURE_SECRET_MARKERS):
                raise ValueError(
                    "SECRET_KEY must be a strong, non-default secret of at least 32 characters in staging/production."
                )
            if self.database_url.strip().lower().startswith("sqlite"):
                raise ValueError(
                    "SQLite DATABASE_URL is not permitted in staging/production; configure PostgreSQL."
                )
            origins = self.cors_origin_list
            if not origins or "*" in origins:
                raise ValueError(
                    "CORS_ORIGINS must specify explicit allowed origins (not '*') in staging/production."
                )
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
