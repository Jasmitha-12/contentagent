# TASKS.md — Creator Intelligence & Revenue OS Execution Backlog

## Rules of Execution
- Work strictly in phase order. Do not start a later phase until the current phase's acceptance checks pass and are reviewed.
- Mark tasks `[x]` **only** after implementation and verification.
- Mark blocked tasks `[!]` with the explicit blocker.
- Record exact test commands and results at each phase boundary.
- Demo data must be visibly labeled; never claim an integration works without a verified test.

---

## PHASE 0 — DISCOVERY AND ARCHITECTURE

### Repository and environment
- [x] Inspect existing repository, framework, dependencies, and conventions (`c:\GitHub\contentagent` is an empty greenfield repo on `main`, 0 commits).
- [x] Identify current working features that must be preserved (none — greenfield).
- [x] Audit local development toolchain (Node `v24.14.1`, npm `11.11.0`, Python `3.15.2`, Docker `29.9.3`; target Python `3.12` in Docker for wheel compatibility).
- [x] Decide VPS dependency policy: local development is **not** blocked on Hostinger KVM 4 credentials; VPS OS/CPU/RAM/disk inspection and domain/HTTPS setup are deferred to Phase 7 / pre-deployment.
- [x] Identify existing environment variables and secret-handling approach (none existed; defined `.env.example`, no secrets in version control).

### Product decisions (Approved)
- [x] JEV: Internal, pluggable decision engine — deterministic, explainable scoring + bounded LLM explanations, replaceable interface.
- [x] LLM: Gemini as initial provider for Phase 1 persona generation & AI functionality; configurable provider abstraction for OpenAI/alternatives; zero hardcoded API keys.
- [x] Instagram (Phase 1): CSV import + manual analytics entry + clearly labeled Demo Mode; Meta OAuth modular and disabled by default (`FEATURE_META_OAUTH_ENABLED=false`).
- [x] Financial defaults: `INR` default currency (multi-currency ready), `18%` configurable GST, tax-exclusive default with tax-inclusive support.
- [x] Research scope: No research connectors in Phase 1; first two source integrations deferred to Phase 2 kickoff.
- [x] Infrastructure: Python 3.12 in Docker; modular monolith with FastAPI, PostgreSQL/`pgvector`, Redis, and Celery.

### Architecture deliverables
- [x] Refine `MASTER_PLAN.md` against repository reality and approved decisions.
- [x] Update `DESIGN.md` with approved Phase 1 & financial scope.
- [x] Update `TASKS.md` with refined Phase 1 dependencies and acceptance criteria.
- [x] Define module boundaries and `/api/v1` API contracts (in `MASTER_PLAN.md`).
- [x] Draft normalized PostgreSQL + pgvector ERD and 35-table schema inventory (in `MASTER_PLAN.md`).
- [x] Define environment variable template (`.env.example`).
- [x] Define test and deployment strategy (in `MASTER_PLAN.md`).

**Phase 0 Exit Criteria:** All Phase 0 decisions resolved and documented; updated documents reviewed and approved before starting Phase 1 implementation.

---

## PHASE 1 — FOUNDATION AND CREATOR ONBOARDING

> **Scope Guardrail:** No research connectors in Phase 1 (deferred to Phase 2). Meta OAuth remains modular and disabled by default (`FEATURE_META_OAUTH_ENABLED=false`). Local development runs via Docker (Python 3.12) without requiring VPS credentials.

### 1.1 Project foundation & secret hygiene
- [x] Add `.gitignore` excluding `.env`, `.env.*` (except `.env.example`), local storage uploads, virtualenvs, `node_modules/`, and build artifacts.
- [x] Create monorepo structure (`frontend/`, `backend/`, `infra/`).
- [x] Configure Docker Compose dev stack (`postgres` with `pgvector`, `redis`, `backend` on Python 3.12, `celery` worker stub, `frontend`) — `docker compose -f infra/docker-compose.dev.yml config --quiet` validated (`exit 0`).
- [!] Run live Docker Compose stack (`docker compose -f infra/docker-compose.dev.yml up --build`) — *Blocked on host: Docker Desktop daemon (`dockerDesktopLinuxEngine`) was not running during verification.*
- [x] Configure Python 3.12 FastAPI project (`pyproject.toml`, Pydantic v2 settings, Ruff, pytest).
- [x] Configure Next.js (App Router) + TypeScript + Tailwind CSS + Recharts frontend (`eslint`, `tsc --noEmit`, `vitest`, `next build`).
- [x] Configure SQLAlchemy 2.0 + Alembic migrations and initial Phase 1 schema migration (`0001_phase1_initial_schema` with `pgvector` extension on PostgreSQL; upgrade/downgrade verified in `test_migrations.py`).
- [x] Implement `GET /api/v1/health` and `GET /api/v1/health/ready` (DB + Redis checks).
- [x] Configure structured JSON logging with correlation IDs and secret redaction.

### 1.2 Authentication and multi-tenancy
- [x] Implement user registration, login, logout, and token refresh (`POST /api/v1/auth/*`).
- [x] Implement secure password hashing (bcrypt via passlib) and JWT handling (secrets from env only).
- [x] Implement `workspaces` and `workspace_members` tenant model; auto-provision isolated workspace on signup.
- [x] Enforce `workspace_id` scoping on every authenticated query and endpoint.
- [x] Add automated cross-tenant isolation tests (`test_strict_tenant_isolation`).
- [x] Build public Landing, Sign up, and Login pages.
- [x] Build authenticated Overview Dashboard shell (`AppShell`) and Workspace Settings page.

### 1.3 Multi-step creator onboarding
- [x] Implement 7-step resumable onboarding API (`GET /api/v1/onboarding`, `PUT /api/v1/onboarding`) persisting progress between steps.
- [x] Build 7-step onboarding UI capturing creator basics, social/import step, niche & sub-niche, target audience, creator objectives, content preferences, language/timezone, and topics to prioritize/avoid.

### 1.4 Instagram integration shell, CSV import, manual entry & Demo Mode
- [x] Implement Integrations status API (`GET /api/v1/integrations`) and UI with honest statuses (`disabled`, `connected`, `disconnected`).
- [x] Scaffold modular Meta OAuth endpoints gated by `FEATURE_META_OAUTH_ENABLED=false` (returning HTTP 501 disabled status until credentials & scopes are supplied), Fernet encrypted token helper, and disconnect/revoke interface.
- [x] Implement CSV template download (`GET /api/v1/analytics/template`) and CSV analytics upload with preview, row-level validation errors, and commit (`POST /api/v1/analytics/import/preview`, `POST /api/v1/analytics/import/commit`).
- [x] Implement manual analytics entry API (`POST /api/v1/analytics/manual`) and form with observation timestamps and documented engagement-rate formulas.
- [x] Implement clearly labeled synthetic Demo Mode (`is_demo = true` isolation + persistent Demo Mode UI banner).
- [x] Implement analytics overview endpoints (`GET /api/v1/analytics/overview`, `GET /api/v1/analytics/content`) labeling metric provenance (`manual_entry`, `csv_import`, `demo`, `Unavailable`).

### 1.5 Creator persona (Gemini via pluggable LLM abstraction)
- [x] Implement configurable LLM provider abstraction (`LLMProvider` interface) with **Gemini** adapter (`GEMINI_API_KEY` from env only), OpenAI adapter stub, and transparent deterministic fallback when no API key is configured.
- [x] Define strict Pydantic Persona JSON schema (`PersonaPayload`) covering all 14 required persona sections + measured analytics observations.
- [x] Implement persona generation service combining onboarding answers + available analytics context (`POST /api/v1/persona/generate`).
- [x] Persist versioned personas (`creator_personas`, `persona_versions`) with active-version tracking.
- [x] Build Persona review, inline edit (`PATCH /api/v1/persona`), version history (`GET /api/v1/persona/versions`), rollback/activate, and regeneration UI.
- [x] Add unit & integration tests for onboarding persistence, CSV import validation, manual analytics entry, persona schema/versioning (deterministic fallback + mocked Gemini), migrations, and tenant isolation.

**Phase 1 Acceptance Criteria:**
- [x] Creator registers into an isolated workspace; cross-tenant isolation tests pass (`7 passed` in `pytest`).
- [x] Multi-step onboarding can be saved, resumed, and completed.
- [x] CSV analytics import and manual analytics entry work with validation and provenance labels.
- [x] Demo Mode is visibly labeled and isolated via `is_demo = true`; Meta OAuth is cleanly disabled by default.
- [x] Persona is generated via the pluggable Gemini provider or transparent deterministic fallback (with zero hardcoded keys), persisted with version history, editable, and regeneratable.
- [x] Backend (`pytest`, `ruff`) and frontend (`tsc --noEmit`, `eslint`, `vitest`, `next build`) checks pass; zero secrets in Git.
- [!] Browser UI screenshots — *Blocked on host: Chrome remote debugging (`DevToolsActivePort`) was unavailable.*

---

## PHASE 2 — RESEARCH INFRASTRUCTURE

### Connector framework
- [ ] Define `BaseSourceConnector` interface and `NormalizedContentRecord` schema.
- [ ] Implement `data_sources` registry, per-source configuration, rate limits, timeouts, retries, and health status.
- [ ] Implement `source_runs` tracking and failure visibility.

### Initial two real connectors
- [ ] Select the first two permitted research sources at Phase 2 kickoff (deferred from Phase 1 by design).
- [ ] Implement Connector 1 and verify with real credentials/access.
- [ ] Implement Connector 2 and verify with real credentials/access.
- [ ] Preserve original URLs, `published_at`, `collected_at`, observed metrics + observation time, and explicit `limitations`.

### Data pipeline
- [ ] Implement Celery ingestion workers with bounded concurrency and idempotency keys.
- [ ] Implement schema normalization, validation, and cleaning.
- [ ] Implement URL/hash deduplication and similarity deduplication.
- [ ] Implement configurable 6-day default recency window filter.
- [ ] Implement batch persistence to `content_records` and ingestion metrics reporting.
- [ ] Add unit and integration tests for deduplication, 6-day filtering, and connector normalization.

**Phase 2 Acceptance:** Two real connectors ingest permitted records with traceable URLs/timestamps, duplicates are handled, failed jobs are visible, and zero fake live data is displayed.

---

## PHASE 3 — TREND INTELLIGENCE, JEV, AND VALIDATION

### Processing & clustering
- [ ] Implement language detection and niche/topic classification.
- [ ] Implement embedding generation and `pgvector` storage (`content_embeddings`).
- [ ] Implement content clustering (`content_clusters`) and 6-day signal aggregation.
- [ ] Preserve `trend_evidence` links and `trend_history` snapshots.

### Trend Intelligence Agent
- [ ] Define `TrendCandidate` schema and momentum/freshness calculations.
- [ ] Detect cross-platform spread and underserved content gaps.
- [ ] Generate concise evidence-backed explanations with explicit limitations.

### JEV Decision Engine
- [ ] Implement `JEVDecisionEngine` matching confirmed contract, with versioned rules (`decision_rule_versions`).
- [ ] Evaluate persona relevance, freshness, audience signals, and prior-recommendation suppression.
- [ ] Produce configurable ranked shortlist and persist `decision_results` with structured rationales.
- [ ] Add deterministic unit tests for JEV ranking and suppression.

### Independent Validation Agent
- [ ] Implement independent weighted scoring (25% momentum, 25% persona, 20% audience, 15% originality, 10% competition, 5% credibility).
- [ ] Enforce thresholds (`<4` Reject, `4-5` Observe, `>5` Qualified, `7.5-8.9` Strong, `9-10` High-priority).
- [ ] Persist `validation_results` including rejected candidates and rejection reasons.
- [ ] Add unit tests for weighted scoring and threshold boundaries.

### Daily Top-10 & Trend Explorer UI
- [ ] Build Daily Recommendations page (displays up to 10 qualified items; fewer if fewer qualify; never fabricates).
- [ ] Build Trend Explorer, Trend Detail (with JEV + Validation panels and clickable evidence), and Validation Reports pages.

**Phase 3 Acceptance:** Clustered trends are evidence-backed, JEV shortlists deterministically, Validator independently scores candidates, only `>5` items appear in Daily Recommendations, and all scoring tests pass.

---

## PHASE 4 — CONTENT STUDIO

- [ ] Define `ContentDraft` schema and persistence linked to `recommendation_id` and `persona_version_id`.
- [ ] Implement original brief generation (title, 3 hooks, full script, scene breakdown, voiceover, visual/B-roll, editing notes, caption, CTA, optional hashtags, duration, platform adaptation, references).
- [ ] Implement persona language, tone, technical depth, and storytelling style controls.
- [ ] Implement section-level regeneration without overwriting untouched sections.
- [ ] Build Content Studio list, Draft Editor, and Content Calendar (Month/Week/List) pages.
- [ ] Add editorial fact-check reminder and draft status workflow (`generated`, `in_progress`, `planned`, `published`, `archived`).
- [ ] Add tests for structured generation output and section regeneration.

**Phase 4 Acceptance:** Creator generates, edits, regenerates sections of, saves, and schedules an original brief linked to a qualified opportunity.

---

## PHASE 5 — PERFORMANCE FEEDBACK AND CONTINUOUS LEARNING

- [ ] Implement `published_content` and `performance_metrics` models and APIs (distinguishing API vs manual/CSV metrics and observation timestamps).
- [ ] Implement creator-specific rolling baseline calculations by format and content pillar.
- [ ] Build Published Content and Performance Analytics dashboards.
- [ ] Link published outcomes back to recommendations, drafts, and persona versions.
- [ ] Implement bounded performance-feedback adjustments for future JEV/recommendation ranking.
- [ ] Configure Celery Beat scheduled trend refresh, stale-trend expiry, and daily/weekly creator reports.
- [ ] Implement Notifications center and user refresh/notification preferences.

**Phase 5 Acceptance:** Creator logs published performance, sees baseline comparisons, and verified feedback updates future rankings without claiming false causality.

---

## PHASE 6 — BRAND DEAL AND REVENUE MANAGEMENT

### Brands, Agencies & Deals
- [ ] Implement CRUD for `brands`, `agencies`, `agency_contacts`, `brand_deals`, and `deal_deliverables`.
- [ ] Implement secure contract/invoice file uploads (`file_assets`).
- [ ] Build Brand Deals pipeline list, Deal Detail, and Brands/Agencies pages.

### Invoices, GST & Payments
- [ ] Implement deterministic `Decimal` / `NUMERIC(14,2)` GST calculations (configurable rate, tax-inclusive and tax-exclusive modes).
- [ ] Implement explicit contractual payment-term trigger (`invoice_date`, `invoice_acceptance_date`, `deliverable_completion_date`, `custom_date`) and `30/40/45/custom`-day due-date calculation.
- [ ] Implement `invoices` and `payment_records` (partial and full payments, outstanding balance, overdue detection).
- [ ] Add comprehensive automated tests for GST, rounding, partial payments, and due-date triggers.

### Reminders & Revenue Analytics
- [ ] Implement Celery reminder scheduler (before-due, due-date, configurable overdue intervals) with in-app notifications.
- [ ] Gate external email reminders behind explicit user authorization and verified SMTP configuration.
- [ ] Implement monthly, quarterly, and annual revenue reports, brand/agency/campaign breakdowns, dip/concentration insights, and clearly labeled forecast estimates.
- [ ] Build Invoices/Payments and Revenue Analytics pages.

**Phase 6 Acceptance:** End-to-end deal-to-payment workflow works, all financial & due-date tests pass, reminders respect authorization, and reports reconcile with stored records.

---

## PHASE 7 — COMMERCIALIZATION AND PRODUCTION DEPLOYMENT

- [ ] Implement configurable subscription plans (`FREE`, `CREATOR`, `PRO`, `AGENCY`), server-side entitlement checks, and `usage_records` metering.
- [ ] Build Subscription & Usage settings UI (payment gateway hook ready).
- [ ] Inspect actual Hostinger KVM 4 VPS specs (`lscpu`, `free -h`, `df -h`, OS) and confirm domain/DNS/HTTPS setup.
- [ ] Create production `docker-compose.prod.yml`, Nginx reverse proxy, HTTPS (Certbot), and VPS-tuned worker concurrency.
- [ ] Implement automated PostgreSQL backups and verify restore procedure.
- [ ] Implement log rotation, health checks, dead-letter queue visibility, and alerting.
- [ ] Run security checks (auth, tenant isolation, upload limits, rate limiting, dependency audit) and realistic data load benchmarks.
- [ ] Document deployment, monitoring, and rollback procedures.

**Phase 7 Acceptance:** Production deployment is repeatable on the inspected VPS, backup/restore is verified, server-side limits are enforced, and all security/load checks pass.
