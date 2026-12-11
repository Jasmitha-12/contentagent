# MASTER_PLAN.md — Creator Intelligence & Revenue OS

> **Status:** Phase 0 — Architecture Approved (Ready for Phase 1 Sign-Off)
> **Last Updated:** 2026-12-11
> **Repository:** `c:\GitHub\contentagent` (`https://github.com/Jasmitha-12/contentagent.git`, branch `main`, 0 commits)

---

## 1. Repository & Environment Audit (Phase 0 Findings)

### 1.1 Repository State
- **Current state:** Empty greenfield Git repository on `main` with no prior commits, source files, database migrations, or configuration files.
- **Preserved features:** None (clean slate).
- **Conventions:** To be established cleanly in Phase 1 (monorepo with `frontend/` and `backend/` plus `infra/`).

### 1.2 Local Development Environment (Observed)
| Tool | Status | Notes |
|---|---|---|
| OS | Windows | PowerShell 5.1 |
| Node.js / npm | `v24.14.1` / `11.11.0` | `pnpm` not installed; use `npm` unless `pnpm` is added |
| Python | `3.15.2` (at `C:\Users\jpepa\AppData\Local\Python\bin\python.exe`) | WindowsApps stub precedes it in PATH. Because 3.15 is bleeding-edge for some compiled ML/DB wheels, **target Python 3.12 in Docker** for reproducible builds and parity with Linux VPS. |
| Docker | `29.9.3` | Compose plugin availability to be verified on host before Phase 1 container startup. |

### 1.3 Hostinger KVM 4 VPS Assumptions (Deferred — Non-Blocking for Local Development)
Direct SSH access to the Hostinger KVM 4 VPS is deferred to pre-production/Phase 7 so local development is never blocked. Before production deployment, inspect the VPS via `lscpu`, `free -h`, `df -h`, and `cat /etc/os-release`; until then, all capacity figures remain **unverified assumptions**:
- Expected baseline (typical KVM 4): 4 vCPU, 16 GB RAM, 200 GB NVMe, Ubuntu LTS.
- **Policy:** Use external LLM/embedding APIs initially (Gemini first) to conserve RAM/CPU; enforce bounded Celery worker concurrency; measure actual memory footprint before claiming throughput (e.g., 100,000+ record capacity requires repeatable benchmarks).

---

## 2. Product Vision & Core Principles

A commercial, multi-tenant SaaS platform uniting two core engines under one creator account:
1. **Engine A — Creator Intelligence Engine:** Onboarding, Instagram integration/import, versioned creator persona, multi-platform content research (6-day default window), processing & semantic clustering, Trend Intelligence, JEV decision-making, independent Validation Agent (weighted 0–10 score, >5 qualified), Daily Top-10 opportunities, original Content Studio briefs, and performance feedback learning.
2. **Engine B — Brand Deal & Revenue Management:** Brands, marketing agencies & contacts, deal lifecycle, deliverables, configurable GST & tax-inclusive/exclusive invoicing, explicit contractual payment-term triggers (30/40/45/custom days), automated reminders, receivables tracking, and revenue analytics/forecasting.

### Non-Negotiable Principles
1. **Evidence before recommendation:** Every trend and opportunity links to real collected URLs, timestamps, and observed signals.
2. **No fabricated data:** Never invent views, follower counts, creator counts, or "connected" OAuth states. Label unavailable metrics and demo mode unmistakably.
3. **Six-day default trend window:** Calculated from UTC `now()`; publication time and collection time stored separately.
4. **Explainable, auditable decisions:** Deterministic scoring and versioned rules for JEV and Validation; LLMs used for bounded interpretation, explanation, and original brief drafting.
5. **Multi-tenant isolation from day one:** Every domain table is scoped to `workspace_id`, enforced in both query layer and automated tests.
6. **Deterministic financials:** Integer minor units or `NUMERIC(14,2)` (`Decimal`), never binary floats; explicit contractual payment triggers; no tax/legal advice claims.
7. **Modular monolith + independent workers:** Avoid premature microservices; keep background workers decoupled from the web/API process.

---

## 3. Target Repository & System Architecture

### 3.1 Planned Monorepo Layout (to be created in Phase 1)
```text
contentagent/
├── frontend/                   # Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts
│   ├── src/
│   │   ├── app/                # Public & authenticated route groups
│   │   ├── components/         # Reusable UI primitives & domain widgets
│   │   ├── lib/                # Typed API client, auth helpers, formatters
│   │   └── types/              # Shared TypeScript contracts
│   └── package.json
├── backend/                    # Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2
│   ├── app/
│   │   ├── core/               # Config, security, logging, DB, Redis, tenancy middleware
│   │   ├── models/             # SQLAlchemy ORM models (tenant-scoped)
│   │   ├── schemas/            # Pydantic request/response & agent I/O contracts
│   │   ├── api/v1/             # Modular FastAPI routers
│   │   ├── services/           # Business logic (auth, persona, financial, feedback, SaaS)
│   │   ├── connectors/         # Independent source connectors (X, Reddit, YouTube, Trends, etc.)
│   │   ├── pipeline/           # Normalization, dedup, classification, embeddings, clustering
│   │   ├── agents/             # Trend Intelligence, JEV Decision, Validation, Content Studio
│   │   └── workers/            # Celery app, task definitions, beat schedules
│   ├── alembic/                # Database migrations
│   ├── tests/                  # Unit, integration, tenant-isolation, financial, scoring tests
│   └── pyproject.toml
├── infra/
│   ├── docker-compose.dev.yml
│   ├── docker-compose.prod.yml
│   ├── nginx/
│   └── scripts/                # Backup, restore, health-check scripts
├── .env.example
├── MASTER_PLAN.md
├── DESIGN.md
└── TASKS.md
```

### 3.2 High-Level Runtime Topology
```text
[Browser / Creator]
        │ HTTPS
   [Nginx Proxy]
     ├──► [Next.js Frontend]
     └──► [FastAPI Backend API] ──► [PostgreSQL + pgvector]
                 │                        ▲
                 ▼                        │
              [Redis] ◄───────────────────┤
                 │                        │
     ┌───────────┼──────────────┬─────────┘
     ▼           ▼              ▼
[Research    [Intelligence   [Content / Reminder /
 Worker]      & Validation    Report Worker]
              Worker]
     │
     ▼
[Permitted External APIs & Sources]
```

### 3.3 Technology Stack
| Layer | Choice | Rationale |
|---|---|---|
| Frontend | Next.js (App Router) + React + TypeScript + Tailwind CSS + Recharts | SSR/SEO for public pages, modular SPA feel for dashboard, strong typing |
| Backend API | Python 3.12 + FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic | Async I/O, strict schema contracts, native Python ecosystem for NLP/clustering |
| Primary DB | PostgreSQL 16 + `pgvector` | Single relational source of truth + semantic vector search without a second DB |
| Queue / Cache | Redis 7 | Task broker, caching, rate-limit counters |
| Workers | Celery + Celery Beat | Bounded concurrency, retries, dead-letter handling, scheduled jobs |
| AI / ML | Gemini API (initial) via pluggable provider abstraction (OpenAI / alternative ready) + `scikit-learn` / `pandas` | Protects VPS RAM/CPU; structured JSON outputs via Pydantic; zero hardcoded keys |
| Deployment | Docker Compose + Nginx + Certbot (HTTPS) | Repeatable single-VPS deployment with isolated service limits |

---

## 4. Module Boundaries & Core Contracts

### 4.1 Domain Modules
1. **Identity & Tenancy (`core/auth`, `services/workspace`):** Registration, Argon2/bcrypt password hashing, JWT/HTTP-only cookie sessions, `workspace_id` context enforcement, RBAC roles (`owner`, `admin`, `member`, `viewer`), audit logging.
2. **Onboarding & Persona (`services/onboarding`, `services/persona`):** Stepwise persistence, CSV import + manual analytics entry + visibly labeled Demo Mode in Phase 1. Meta OAuth stays modular and disabled by default (`FEATURE_META_OAUTH_ENABLED=false`) until app credentials and permissions are verified. Versioned structured Persona JSON generated via the configurable LLM abstraction (Gemini initially) and consumed by all downstream agents.
3. **Research Connectors (`connectors/` — Phase 2+):** Abstract `BaseSourceConnector` interface returning `NormalizedContentRecord` with source URL, stable external ID, `published_at`, `collected_at`, permitted metadata, observed metrics + observation timestamp, and `limitations`. Independent rate limits, retries, and health tracking per source. *(Not implemented in Phase 1; first two sources selected at Phase 2 kickoff.)*
4. **Data Processing Pipeline (`pipeline/`):** Batch ingestion → schema validation → cleaning → URL/hash + similarity deduplication → language detection → niche classification → embedding generation (`pgvector`) → clustering (`scikit-learn` / HDBSCAN or agglomerative) → 6-day time-window aggregation. Never sends raw corpus to an LLM.
5. **Trend Intelligence Agent (`agents/trend_intelligence.py`):** Consumes clustered records + evidence; outputs `TrendCandidate` with momentum, freshness, cross-platform spread, competition/saturation signals, content gaps, and explicit limitations.
6. **JEV Decision Layer (`agents/jev.py`):** Internal, pluggable `JEVDecisionEngine` interface. Starts with deterministic, explainable scoring and configurable rules (persona fit, freshness, audience signals, prior-recommendation suppression) plus bounded LLM explanations (Gemini initially) → ranked configurable shortlist (e.g., top `N` from candidates) with versioned rule ID and structured rationale. Interface remains replaceable for future models/providers.
7. **Independent Validation Agent (`agents/validator.py`):** Independently inspects evidence for JEV's shortlist. Weighted 0–10 score:
   - Trend momentum: `25%`
   - Persona relevance: `25%`
   - Audience interest: `20%`
   - Content originality / gap: `15%`
   - Competition / saturation: `10%`
   - Source credibility / evidence quality: `5%`
   - Thresholds: `< 4` Reject, `4–5` Observe, `> 5` Qualified, `7.5–8.9` Strong, `9–10` High-priority. Only `> 5` shown in Daily Top-10 (shows fewer if fewer qualify; rejected items kept in audit history).
8. **Content Studio Agent (`agents/content_studio.py`):** Transforms a qualified opportunity + active Persona version into an original brief: title, 3 hooks, full script, scene breakdown, voiceover, visual/B-roll directions, editing notes, caption, CTA, optional hashtags, duration, platform adaptation, and source references/fact-check prompts. Supports section-level regeneration and editorial status workflow.
9. **Performance Feedback Engine (`services/feedback.py`):** Tracks published content & metrics (platform-synced or manually entered, labeled distinctly), computes creator-specific rolling baselines by format/pillar, and feeds bounded weight adjustments into future JEV/ranking runs.
10. **Brand Deal & Revenue Engine (`services/revenue/`):** Brands, agencies, contacts, deals, deliverables, configurable GST (default `18%`, tax-exclusive default with tax-inclusive support), default currency `INR` (`₹`) with multi-currency schema support per deal, invoices, partial/full payments, explicit contractual payment-term triggers (`invoice_date`, `invoice_acceptance_date`, `deliverable_completion_date`, `custom_date`) + term days (`30`, `40`, `45`, or custom), reminder scheduling (in-app default; external email strictly opt-in with verified credentials), and monthly/quarterly/annual reports + clearly labeled forecast estimates.
11. **SaaS Commercial Layer (`services/billing/`):** Configurable plans (`FREE`, `CREATOR`, `PRO`, `AGENCY`), server-side entitlement checks, usage metering (`usage_records`), ready for payment gateway integration in Phase 7.

---

## 5. Initial Database Schema (PostgreSQL + pgvector)

All tables use `UUID` primary keys (`gen_random_uuid()`), UTC `TIMESTAMPTZ` (`created_at`, `updated_at`), and `workspace_id` foreign keys on all tenant-owned data with composite indexes `(workspace_id, ...)`.

### 5.1 Entity Groups & Key Tables

```mermaid
erDiagram
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : has
    USERS ||--o{ WORKSPACE_MEMBERS : joins
    WORKSPACES ||--o{ CREATOR_PROFILES : owns
    WORKSPACES ||--o{ CREATOR_PERSONAS : owns
    CREATOR_PERSONAS ||--o{ PERSONA_VERSIONS : versions
    WORKSPACES ||--o{ SOCIAL_ACCOUNTS : connects
    SOCIAL_ACCOUNTS ||--o{ SOCIAL_ANALYTICS : tracks
    DATA_SOURCES ||--o{ SOURCE_RUNS : executes
    SOURCE_RUNS ||--o{ CONTENT_RECORDS : ingests
    CONTENT_RECORDS ||--o{ CONTENT_EMBEDDINGS : embeds
    CONTENT_CLUSTERS ||--o{ TRENDS : produces
    TRENDS ||--o{ TREND_EVIDENCE : cites
    TRENDS ||--o{ TREND_HISTORY : snapshots
    TRENDS ||--o{ DECISION_RESULTS : evaluated_by_jev
    DECISION_RESULTS ||--o{ VALIDATION_RESULTS : validated_by
    VALIDATION_RESULTS ||--o{ RECOMMENDATIONS : qualifies
    RECOMMENDATIONS ||--o{ CONTENT_DRAFTS : generates
    CONTENT_DRAFTS ||--o{ PUBLISHED_CONTENT : publishes
    PUBLISHED_CONTENT ||--o{ PERFORMANCE_METRICS : measures
    WORKSPACES ||--o{ BRAND_DEALS : manages
    BRANDS ||--o{ BRAND_DEALS : sponsors
    AGENCIES ||--o{ AGENCY_CONTACTS : employs
    AGENCIES ||--o{ BRAND_DEALS : represents
    BRAND_DEALS ||--o{ DEAL_DELIVERABLES : requires
    BRAND_DEALS ||--o{ INVOICES : bills
    INVOICES ||--o{ PAYMENT_RECORDS : receives
    INVOICES ||--o{ PAYMENT_REMINDERS : schedules
```

### 5.2 Table Inventory (35 Core Tables)
- **Identity & SaaS:** `users`, `workspaces`, `workspace_members`, `plans`, `subscriptions`, `usage_records`, `audit_logs`, `notifications`, `file_assets`
- **Creator & Social:** `creator_profiles`, `creator_preferences`, `creator_personas`, `persona_versions`, `social_accounts`, `social_account_tokens` (Fernet/KMS encrypted), `social_analytics`, `integrations`
- **Research & Trends:** `data_sources`, `source_runs`, `content_records` (unique constraint on `(source_id, external_id)` + `url_hash`), `content_embeddings` (`vector(1536)` or configurable dim), `content_clusters`, `trends`, `trend_evidence`, `trend_history`
- **Decisions & Content:** `agent_runs`, `decision_rule_versions`, `decision_results` (JEV), `validation_results`, `recommendations`, `content_drafts`, `published_content`, `performance_metrics`
- **Brand Deals & Revenue:** `brands`, `agencies`, `agency_contacts`, `brand_deals`, `deal_deliverables`, `payment_terms`, `invoices` (`NUMERIC(14,2)`), `payment_records` (`NUMERIC(14,2)`), `payment_reminders`, `revenue_reports`

### 5.3 Key Schema Guardrails
- **Financial precision:** All monetary columns use `NUMERIC(14, 2)` + ISO-4217 `currency` (`CHAR(3)`). Never `FLOAT`.
- **Timestamps:** `content_records` stores `published_at` (nullable if source omits it) separately from `collected_at` (non-null).
- **Demo isolation:** Records originating from demo mode carry `is_demo BOOLEAN NOT NULL DEFAULT FALSE` so demo and real data never mix silently.

---

## 6. REST API Surface (`/api/v1`)

| Domain | Endpoints |
|---|---|
| Health | `GET /health`, `GET /health/ready` (DB + Redis checks) |
| Auth & Workspace | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `GET /me`, `GET /workspace`, `PATCH /workspace` |
| Onboarding & Persona | `GET /onboarding`, `PUT /onboarding`, `POST /persona/generate`, `GET /persona`, `PATCH /persona`, `GET /persona/versions`, `POST /persona/versions/{version_id}/activate` |
| Integrations & Analytics | `GET /integrations`, `GET /integrations/instagram/connect` *(disabled by default)*, `GET /integrations/instagram/callback` *(disabled by default)*, `DELETE /integrations/{provider}`, `POST /analytics/import/preview`, `POST /analytics/import/commit`, `POST /analytics/manual`, `GET /analytics/overview`, `GET /analytics/content` |
| Research & Recommendations | `GET /sources`, `POST /research/run`, `GET /research/jobs/{job_id}`, `GET /trends`, `GET /trends/{trend_id}`, `GET /recommendations/daily`, `GET /recommendations/{id}`, `PATCH /recommendations/{id}` |
| Content Studio | `POST /content-drafts`, `GET /content-drafts`, `GET /content-drafts/{id}`, `PATCH /content-drafts/{id}`, `POST /content-drafts/{id}/regenerate-section`, `POST /content-drafts/{id}/status`, `GET /calendar` |
| Published & Feedback | `POST /published-content`, `GET /published-content`, `POST /published-content/{id}/metrics`, `GET /performance/overview` |
| Brand Deals & Revenue | `CRUD /brands`, `CRUD /agencies`, `CRUD /agencies/{id}/contacts`, `CRUD /brand-deals`, `CRUD /brand-deals/{id}/deliverables`, `POST /brand-deals/{id}/invoices`, `GET /invoices`, `POST /invoices/{id}/payments`, `GET /payments/overdue`, `PUT /invoices/{id}/reminders`, `GET /revenue/summary`, `GET /revenue/reports` |
| Notifications & SaaS | `GET /notifications`, `PATCH /notifications/{id}`, `GET /subscription`, `GET /usage` |

All list endpoints support pagination (`limit`, `offset`), filtering, and OpenAPI schema generation via FastAPI.

---

## 7. Test & Deployment Strategy

### 7.1 Automated Testing Layers
- **Unit tests (`pytest`):** JEV rule evaluation, Validation weighted scoring & thresholds, GST & tax-inclusive/exclusive math, payment due-date calculation across all triggers, deduplication & 6-day window filtering, persona schema validation.
- **Integration tests (`pytest` + test PostgreSQL):** Full API contract tests, Alembic migration up/down verification, Celery task idempotency.
- **Security / Tenant Isolation tests:** Automated cross-tenant access tests verifying Workspace A cannot read, update, or delete Workspace B records across every router.
- **Frontend tests:** TypeScript strict check (`tsc --noEmit`), ESLint, and component tests for critical forms/flows.

### 7.2 Deployment Strategy (Hostinger KVM 4 VPS)
- **Containerized stack:** `nginx`, `frontend`, `api`, `postgres` (pgvector image), `redis`, `worker-research`, `worker-intelligence`, `worker-general`, `celery-beat`.
- **Resource safety:** Explicit Docker `mem_limit` and Celery `--concurrency` tuned *after* inspecting actual VPS RAM/CPU; container `restart: unless-stopped`; health checks on all services.
- **Backups & Rollback:** Nightly `pg_dump` encrypted backups with documented restore test; Alembic migration rollback procedures; versioned Docker image tags.

---

## 8. Delivery Phases

We follow a strict phase-gated roadmap (aligned with `TASKS.md`):
- **Phase 0 (Current):** Discovery, repository audit, `MASTER_PLAN.md`, `DESIGN.md`, `TASKS.md`, `.env.example`, and unresolved decisions sign-off.
- **Phase 1:** Foundation (Docker Python 3.12 + PostgreSQL/pgvector + Redis + Next.js), `.gitignore` & secret hygiene, auth & multi-tenant workspaces, public pages, base dashboard shell, multi-step onboarding, CSV import + manual analytics entry + clearly labeled Demo Mode (Meta OAuth modular & disabled by default), versioned creator persona generation via pluggable Gemini provider. *(No research connectors in Phase 1.)*
- **Phase 2:** Research connector framework, first 2 verified real connectors, normalized ingestion, deduplication, 6-day filter, job monitoring.
- **Phase 3:** Processing, embeddings & clustering, Trend Intelligence Agent, JEV decision engine, Independent Validation Agent, Daily Top-10 UI & Trend Explorer.
- **Phase 4:** Content Studio (original briefs, 3 hooks, scripts, scenes, section regeneration, editorial workflow, content calendar).
- **Phase 5:** Published content tracking, performance metrics import/entry, creator baseline comparisons, feedback-informed ranking, continuous refresh jobs & reports.
- **Phase 6:** Brand Deal & Revenue Manager (brands, agencies, contacts, deals, deliverables, GST/invoices, explicit payment triggers, reminders, revenue analytics & labeled forecasts).
- **Phase 7:** SaaS plans & server-side usage limits, production Docker Compose + Nginx + HTTPS, VPS tuning, backups/restore test, security & load testing.

---

## 9. Approved Architecture Decisions (Phase 0 Sign-Off)

| Area | Approved Decision |
|---|---|
| **JEV** | Internal, pluggable decision engine. Deterministic, explainable scoring + bounded LLM explanations. Replaceable interface. |
| **LLM Provider** | **Gemini** as initial provider for Phase 1 persona generation and AI tasks; configurable provider abstraction for future OpenAI or alternative providers; zero hardcoded API keys. |
| **Instagram (Phase 1)** | CSV import + manual analytics entry + clearly labeled Demo Mode. Meta OAuth kept modular and disabled by default (`FEATURE_META_OAUTH_ENABLED=false`) until credentials and permissions are available. |
| **Financial Defaults** | Default currency `INR`, default GST `18%` (configurable), tax-exclusive pricing by default, with tax-inclusive toggle and multi-currency schema support. |
| **Research Scope** | No research connectors in Phase 1. Selection of the first two permitted source connectors is deferred to Phase 2. |
| **Infrastructure** | Python 3.12 in Docker; modular monolith with FastAPI, PostgreSQL + `pgvector`, Redis, and Celery. |
| **VPS & Deployment** | Local development is not blocked on Hostinger KVM 4 credentials; VPS inspection and production sizing occur in Phase 7 / pre-deployment. |
