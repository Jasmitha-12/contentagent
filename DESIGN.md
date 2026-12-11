# DESIGN.md — Creator Intelligence & Revenue OS

> **Scope:** Information architecture, page inventory, component structure, user flows, and required UI states. Visual theme (palette, typography, motion) is intentionally decoupled so it can be applied cleanly in Phase 1 without altering product structure.

---

## 1. Information Architecture & Route Map

```text
Public Routes (Unauthenticated)
├── /                       Landing page
├── /features               Feature breakdown (Engine A + Engine B)
├── /pricing                Subscription plans (Free, Creator, Pro, Agency)
├── /about                  Product vision & principles
├── /faq                    Frequently asked questions
├── /signup                 Registration
└── /login                  Sign in & password reset

Authenticated App Shell (/app/*)
├── /app                    Overview Dashboard (Engine A + Engine B summary)
├── /app/onboarding         Multi-step Creator Onboarding (7 steps, save & resume)
├── /app/persona            Creator Persona (view, edit, regenerate, version history)
├── /app/integrations       Social & Research Integrations + CSV Import + Demo Mode
├── /app/analytics          Instagram & Account Analytics + Content Performance
├── /app/recommendations    Daily Top-10 Content Opportunities
├── /app/trends             Trend Explorer (search, 6-day default filter, sort)
├── /app/trends/[id]        Trend Detail + JEV Decision Panel + Validation Report
├── /app/validations        Validation Reports Audit Log (qualified, observe, rejected)
├── /app/studio             Content Studio (draft list by status)
├── /app/studio/[id]        Content Draft Editor (hooks, script, scenes, section regen)
├── /app/calendar           Content Calendar (Month / Week / List)
├── /app/published          Published Content & Performance Entry/Comparison
├── /app/deals              Brand Deals List (pipeline tabs)
├── /app/deals/[id]         Deal Detail (deliverables, financials, invoices, payments, reminders)
├── /app/deals/brands       Brands & Agencies / Contacts directory
├── /app/payments           Invoices & Payment Tracking (pending, overdue, history)
├── /app/revenue            Revenue Analytics & Reports (monthly/quarterly/annual + forecasts)
├── /app/notifications      Notification Center (trends, jobs, deliverables, payments)
└── /app/settings           Profile, Persona Preferences, Integrations, Subscription & Usage, Security
```

---

## 2. Global Application Shell

### Persistent Navigation & Chrome
- **Primary Sidebar Navigation (7 groups):**
  1. Overview
  2. Creator Intelligence (Daily Recommendations, Trend Explorer, Validation Reports)
  3. Content (Content Studio, Content Calendar, Published Content)
  4. Analytics (Account Overview, Content Performance)
  5. Brand Deals & Revenue (Deals, Brands & Agencies, Invoices & Payments, Revenue Reports)
  6. Notifications (with unread badge)
  7. Settings (Profile, Persona, Integrations, Subscription & Usage, Security)
- **Top Bar:**
  - Active Workspace / Creator switcher (agency-ready)
  - Page title & primary contextual CTA
  - Global **Demo Mode Banner** (sticky, unmistakable whenever demo dataset is active)
  - Data freshness badge (e.g., `Last refreshed: 14m ago`)
  - Account menu

---

## 3. Core Page Specifications

### 3.1 Public Pages (`/`, `/features`, `/pricing`, `/about`, `/faq`, `/signup`, `/login`)
- **Landing:** Hero with core promise ("Know what to create next, understand why it will work, get the complete content draft, and manage the business behind your creator journey"), Engine A & Engine B workflow previews, evidence-based validation explanation, pricing preview, FAQ, footer.
- **Auth (`/signup`, `/login`):** Name, email, password, terms consent; inline validation; clear states for invalid credentials, session expired, account disabled, and password reset.

### 3.2 Creator Onboarding (`/app/onboarding`)
7-step resumable wizard persisted to PostgreSQL after each step:
1. **Creator Basics:** Name, creator type, primary platform, country/timezone, preferred language.
2. **Instagram Integration / Import:** Modular Meta OAuth status card (disabled by default until verified app credentials/permissions exist; never asks for Instagram passwords); **CSV upload** with column mapper, validation preview, and error reporting; **manual analytics entry form** (profile snapshot & recent post metrics); and a clearly labeled **Demo Mode** toggle.
3. **Niche & Positioning:** Primary niche, sub-niche, categories to cover, topics to avoid, currently creating vs transitioning.
4. **Target Audience:** Age range, geography, language, interests, audience problems/expectations, knowledge level.
5. **Creator Objectives:** Multi-select (fame, followers, reach, personal branding, authority, brand collaborations, monetization, business leads).
6. **Content Preferences:** Formats (storytelling, educational, tutorials, reviews, talking-head, faceless, short-form, long-form), tone, language, posting frequency, production constraints.
7. **Persona Review:** Displays generated structured persona; actions to Edit, Regenerate, or Confirm & Enter Dashboard.

### 3.3 Overview Dashboard (`/app`)
Modular layout combining both engines:
- **Header:** Greeting, active persona summary badge, last refresh timestamp, rate-limited manual refresh trigger.
- **KPI Strip (each card displays period, source, and "Unavailable" rather than fake zeros):**
  - Followers (when connected/imported)
  - Recent Reach / Views
  - Qualified Opportunities Today (`N / 10`)
  - Drafts in Progress
  - Pending Brand Payments (with overdue highlight)
  - Monthly Revenue (received vs invoiced)
- **Engine A Panel:** Top opportunities preview, emerging trend momentum, recent post performance vs baseline, upcoming calendar items.
- **Engine B Panel:** Active deals, upcoming deliverable deadlines, overdue/approaching payments, monthly & quarterly revenue summary.

### 3.4 Creator Persona (`/app/persona`)
- Structured cards for Identity, Positioning, Niche/Sub-niche, Audience Profile, Content Pillars, Voice & Storytelling Style, Preferred Formats, Strengths & Content Gaps, Goals, Research Categories, Topics to Prioritize/Avoid, and Instagram-derived observations.
- Version badge (`v1`, `v2`, …), last updated timestamp, Edit inline, Regenerate (full or section), Version History drawer with rollback/activate.

### 3.5 Social & Research Integrations (`/app/integrations`)
- **Cards:** Instagram (modular Meta OAuth — disabled by default in Phase 1 until credentials/permissions are verified). Research source cards (X, Reddit, YouTube, TikTok, Google Trends, Industry/News RSS) are introduced in Phase 2+ and clearly marked `Not Configured` / `Coming in Phase 2` until connected.
- Each card shows real status (`Connected`, `Disabled / Not Configured`, `Permission Required`, `Error`, `Demo Only`), supported fields, last sync timestamp, rate-limit/health state, and Connect/Disconnect/Configure actions.
- **Manual Analytics Import & Entry (Phase 1 Core):**
  - **CSV Upload:** Drag-and-drop, column mapping, validation preview, error report, commit button.
  - **Manual Analytics Entry:** Structured form to record profile metrics (followers, reach, period) and recent post metrics with explicit observation date.
  - **Demo Mode:** Clearly labeled sample dataset toggle (`Demo Data` badge/banner).

### 3.6 Daily Recommendations (`/app/recommendations`)
- Header: Date, active 6-day research window, last evaluated timestamp, active persona version, queue/refresh status.
- Displays **up to 10** qualified opportunities (validation score `> 5.0 / 10`). If fewer qualify, shows the exact qualified count with an honest explanation—never pads with fabricated items.
- **Opportunity Card:** Topic title, validation score (`/10`) + tier badge (`Qualified`, `Strong`, `High Priority`), trend momentum & freshness badge, supporting platform chips, measured supporting record count, "Why it fits you" summary, recommended format/angle, evidence preview links, and actions (`Inspect Evidence`, `Generate Draft`, `Save`, `Dismiss`, `Add to Calendar`).
- Filters: Category, platform, score band, status, format.

### 3.7 Trend Explorer & Trend Detail (`/app/trends`, `/app/trends/[id]`, `/app/validations`)
- **Explorer:** Search, 6-day default window (configurable), platform, category, momentum, saturation filters; sort by score, freshness, or momentum.
- **Trend Detail:**
  1. Topic overview & cross-platform spread timeline.
  2. Supporting source records table (clickable original URLs, platform, publication date, collection date, observed metrics with timestamps, unavailable fields marked explicitly).
  3. **JEV Decision Panel:** Decision (`Shortlisted` / `Observed` / `Rejected`), rank, rule version, structured rationale, prior-recommendation similarity check.
  4. **Independent Validation Panel:** Weighted score (`/10`), 6-criterion breakdown table (score, weight, explanation), evidence quality, uncertainty/limitations, validator version & run timestamp.

### 3.8 Content Studio & Calendar (`/app/studio`, `/app/studio/[id]`, `/app/calendar`)
- **Studio List:** Status tabs (`All`, `Generated`, `In Progress`, `Planned`, `Published`, `Archived`).
- **Draft Editor:** Linked source opportunity & references, editorial fact-check notice, controls for Language, Tone, Duration, Format, Technical Depth, and Storytelling Style.
- **Editable + Individually Regeneratable Sections:** Working Title, 3 Hook Alternatives (with active selection), Full Script, Scene-by-Scene Breakdown, Voiceover, Visual / B-Roll Directions, Editing Instructions, Caption, CTA, Hashtags.
- **Actions:** Save, Regenerate Section, Duplicate, Add to Calendar, Mark Published, Archive.
- **Calendar:** Month / Week / List views; manual scheduling and status tracking (never claims auto-publishing unless an authorized publishing integration exists).

### 3.9 Published Content & Performance Analytics (`/app/published`, `/app/analytics`)
- Track published posts linked back to drafts and recommendations.
- Clearly badge metric source (`Instagram API` vs `Manual Entry` vs `CSV Import`) and observation timestamp.
- Compare each post against the creator's own rolling baseline (never against unrelated creators).
- Breakdown by topic, content pillar, format, duration, and hook style; highlight data gaps and suggested experiments without claiming false causality.

### 3.10 Brand Deals, Payments & Revenue (`/app/deals`, `/app/deals/[id]`, `/app/payments`, `/app/revenue`)
- **Deal List:** Pipeline tabs (`All`, `Proposed`, `Negotiating`, `Confirmed`, `In Progress`, `Awaiting Payment`, `Paid`, `Overdue`, `Closed`).
- **Create/Edit Deal Form:** Brand, agency, contact person (name, email, phone), campaign name & description, deal amount, currency (default `INR`, multi-currency ready), tax-exclusive (default) vs tax-inclusive toggle, configurable GST % (default `18%`), live deterministic preview of taxable amount / GST / invoice total, deliverables with deadlines, explicit contractual payment trigger selector (`Invoice Date`, `Invoice Acceptance Date`, `Deliverable Completion Date`, `Custom Date`), payment term (`30`, `40`, `45`, or custom days), computed due date, notes, contract/invoice file upload.
- **Deal Detail:** Financial breakdown, deliverables checklist, invoices, partial/full payment recording, outstanding balance, reminder schedule & history, attachments.
- **Reminders Control:** Pre-due, due-date, and overdue interval configuration; in-app notifications enabled by default; external emails strictly gated behind explicit user opt-in and verified SMTP/provider config.
- **Revenue Analytics (`/app/revenue`):** Monthly, quarterly, and annual revenue charts (Recharts); received vs pending vs overdue receivables; average deal value; revenue by brand, agency, and campaign type; period-over-period comparisons; concentration & dip callouts; future forecasts **explicitly badged as Estimates** with historical basis shown.

### 3.11 Notifications & Settings (`/app/notifications`, `/app/settings`)
- **Notifications:** Categorized feed (new qualified trend, score shift, draft ready, research job failed, deliverable approaching, payment approaching/due/overdue, weekly report ready) with deep links and timestamps.
- **Settings:** Profile & timezone, Persona & refresh preferences, Connected integrations, Subscription plan & server-side usage meters, Security (password, sessions, data export, account deletion).

---

## 4. Mandatory Shared UI States & Labeling Rules

Every data-driven view MUST implement explicit states for:
1. **Loading** (skeletons, never layout-shifting spinners alone)
2. **Empty** (actionable guidance, e.g., "Import CSV or connect Instagram to see analytics")
3. **Error** (actionable retry + error reference ID)
4. **Partial Data** (render available metrics; mark missing fields `Unavailable`)
5. **Stale Data** (visible warning when refresh window has elapsed)
6. **Demo Mode** (persistent badge/banner distinguishing sample data from production)
7. **Permission Unavailable / Integration Disconnected** (clear explanation without faking success)

### Consistent Provenance Badges
- `Measured` vs `Estimated`
- `AI-Generated` vs `Creator-Edited`
- `Live Integration` vs `Manual / CSV` vs `Demo Data`
- Explicit UTC/local-converted timestamps on all metrics, trends, and validations.

---

## 5. Responsive Breakpoints
- **Desktop (`>= 1280px`):** Persistent sidebar + multi-column analytics/dashboard grids.
- **Tablet (`768px–1279px`):** Collapsible navigation drawer + 2-column layouts.
- **Mobile (`< 768px`):** Bottom/drawer navigation, single-column stacked cards, touch-friendly forms, responsive stacked/scrollable financial tables.
