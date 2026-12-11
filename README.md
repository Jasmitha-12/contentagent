# Creator Intelligence & Revenue OS

An AI-powered, multi-tenant Creator Intelligence and Brand Deal Management SaaS platform.

> **Current Stage:** Phase 1 — Foundation, Authentication, Multi-Tenancy, Creator Onboarding, Instagram Analytics (CSV / Manual / Demo Mode), and Versioned Creator Persona.

---

## Architecture Overview

- **Frontend (`frontend/`):** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Recharts.
- **Backend (`backend/`):** Python 3.12 (in Docker), FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), Alembic migrations, Celery + Redis worker infrastructure.
- **Database:** PostgreSQL 16 with `pgvector` extension enabled in migration `0001_phase1_initial_schema`.
- **LLM Abstraction:** Pluggable `LLMProvider` interface configured for **Gemini** (`GEMINI_API_KEY` from environment only), with a transparent deterministic fallback when no API key is configured and an extension point for OpenAI or alternative providers.
- **Instagram Integration (Phase 1):** CSV template download, CSV upload & row-level validation, manual analytics entry, documented engagement-rate formulas, clearly labeled synthetic Demo Mode (`is_demo = true`), and modular Meta OAuth endpoints disabled by default (`FEATURE_META_OAUTH_ENABLED=false`).

---

## Local Development Setup

### 1. Environment Variables
Copy `.env.example` to `.env` and fill in your local values (never commit `.env` to Git):

```bash
cp .env.example .env
```

Key environment variables (see `.env.example` for the full reference):
- `SECRET_KEY` — JWT signing secret (min 32 chars in production).
- `TOKEN_ENCRYPTION_KEY` — Fernet key for encrypting OAuth tokens at rest.
- `DATABASE_URL` — PostgreSQL async connection string.
- `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND` — Redis endpoints.
- `LLM_PROVIDER` (`gemini`), `GEMINI_API_KEY`, `LLM_MODEL` (`gemini-2.5-flash`). If `GEMINI_API_KEY` is blank, persona generation transparently uses `deterministic_fallback`.
- `FEATURE_META_OAUTH_ENABLED` — `false` by default in Phase 1.
- `DEFAULT_CURRENCY` (`INR`), `DEFAULT_GST_RATE` (`18.00`), `DEFAULT_TAX_MODE` (`exclusive`).

### 2. Run with Docker Compose (Recommended — Python 3.12 + PostgreSQL/pgvector + Redis)
Ensure Docker Desktop is running, then start all services:

```bash
docker compose -f infra/docker-compose.dev.yml up --build
```

Services:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api/v1
- **OpenAPI / Swagger Docs:** http://localhost:8000/api/v1/docs
- **PostgreSQL + pgvector:** `localhost:5432`
- **Redis:** `localhost:6379`

### 3. Running Tests Locally

#### Backend Tests & Linting
```bash
cd backend
pytest -v
ruff check app tests
```

#### Frontend Typecheck, Lint, Unit Tests & Build
```bash
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Phase 1 API Surface (`/api/v1`)

| Method & Path | Description |
|---|---|
| `GET /health`, `GET /health/ready` | Liveness and DB/Redis readiness checks |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` | JWT authentication & isolated workspace provisioning |
| `GET /me`, `GET /workspace`, `PATCH /workspace` | Current user & workspace settings |
| `GET /onboarding`, `PUT /onboarding`, `GET /profile`, `PATCH /profile` | 7-step resumable creator onboarding & profile |
| `GET /integrations`, `GET /integrations/instagram/connect`, `DELETE /integrations/{provider}` | Honest integration statuses (Meta OAuth disabled by default) |
| `GET /analytics/template` | Download Instagram CSV analytics template |
| `POST /analytics/import/preview`, `POST /analytics/import/commit` | Row-level CSV validation preview & PostgreSQL commit |
| `POST /analytics/manual`, `DELETE /analytics/entries/{entry_id}` | Manual Instagram post analytics entry |
| `POST /analytics/demo-mode` | Toggle isolated synthetic Demo Mode |
| `GET /analytics/overview`, `GET /analytics/content` | Aggregated overview (with formulas) & recorded posts |
| `POST /persona/generate`, `GET /persona`, `PATCH /persona` | Generate (Gemini or deterministic fallback) & edit persona |
| `GET /persona/versions`, `POST /persona/versions/{version_id}/activate` | Version history & rollback/activation |

---

## Documentation
- [MASTER_PLAN.md](MASTER_PLAN.md) — Approved architecture, schema, and delivery phases
- [DESIGN.md](DESIGN.md) — Information architecture, pages, and UI state rules
- [TASKS.md](TASKS.md) — Phase-by-phase execution backlog and acceptance criteria
