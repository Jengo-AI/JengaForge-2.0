# JengaForge — Workspace Production Launch Roadmaps

Target starting minimum cohort across the original 12 cloud-oriented workspaces: **470 pilot seats** (Thumbnail Safi and Workflow Stacks ship locally with zero server quota required).

# PromptSoko — Production Launch Roadmap

- **Current State:** Demo Simulation -> Full Production
- **Starting Minimum Cohort:** 75 users (25 prompt authors + 50 active buyers)
- **Daily Quota Envelope:** No live AI quota required for browsing; 200 checkout webhook verifications/day.
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
Marketplace discovery stalls below ~25 distinct skills across all 4 categories; 50 buyers gives each author >= 2 verified transactions/month to validate pricing and payout settlement.

## Already Live in Codebase
- Public /prompt_listings Firestore catalog with strict field sizes and author UID immutability
- Atomic writeBatch unlock updating owned_skills, sales counter, and simulated ledger together
- Owner/admin delete guard and category/text filtering

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Lock server-authoritative skill unlock fulfillment** (Security · Blocker)
  - Acceptance: Move purchase verification behind a server webhook or Cloud Function so /owned_skills and sales increments only commit after verified checkout confirmation.
- [ ] **Pre-publish prompt variable & schema linter** (Backend · High)
  - Acceptance: Validate uploaded promptTemplate syntax, strip malicious injection patterns, and verify {{variable}} placeholders before listing reaches public status.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Connect M-Pesa Daraja & Card escrow checkout** (Backend · Blocker)
  - Acceptance: Route PromptSoko unlocks through live KahawaPay payment links with 85/15 creator-platform split and M-Pesa receipt references.
- [ ] **Creator payout onboarding & receipt PDFs** (Product · High)
  - Acceptance: Collect verified M-Pesa Till/Paybill or settlement bank account in /users/{uid}/private/info and generate buyer VAT/KES receipts.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Buyer abuse report & admin moderation queue** (Community · High)
  - Acceptance: Add report button on every listing writing to /reports with /admins/{uid} takedown action and automatic refund flag.
- [ ] **Onboard first 25 verified authors + 50 pilot buyers** (Community · Standard)
  - Acceptance: Seed 25 vetted Nairobi/East Africa author packs across all 4 categories and verify 10 consecutive real KES/Card unlocks without manual intervention.

---

# SafariLearn — Production Launch Roadmap

- **Current State:** Hosted Preview -> Full Production
- **Starting Minimum Cohort:** 40 users (20 Beginner · 12 Intermediate · 8 Pro learners)
- **Daily Quota Envelope:** 20 AI tutor turns/learner/day (~800 daily requests max at peak).
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
40 concurrent learners across 3 tracks generates sufficient peer exercise feedback and tutor query variance while staying inside 1,000 Gemini tutor requests/day.

## Already Live in Codebase
- 5 structured modules across Beginner, Intermediate, and Pro tracks
- Verified Firebase Auth + Firestore persistence at /users/{uid}/safari_progress
- Server-proxied /api/ai/safari-tutor endpoint with Zod validation

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Replace in-memory AI quota with shared Redis/Firestore counter** (Infra · Blocker)
  - Acceptance: Persist per-UID daily tutor limits in distributed storage so multi-instance deploys enforce the 20/day cap reliably.
- [ ] **Persist multi-turn tutor Q&A history per lesson** (Backend · High)
  - Acceptance: Store learner-tutor exchanges under /users/{uid}/safari_threads/{lessonId} capped at 20 turns/lesson for cross-device resume.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Move curriculum catalog into Firestore CMS collection** (Product · High)
  - Acceptance: Serve modules from /safari_modules (admin-writable) with versioning so instructors ship new labs without frontend redeploys.
- [ ] **Automated Field Drill rubric grader** (Backend · High)
  - Acceptance: Evaluate learner drill submissions against structured pass/fail criteria before unlocking track completion badges.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Verifiable track completion certificates** (Product · Standard)
  - Acceptance: Generate signed certificate URLs (/certificates/{certId}) once all modules in Beginner, Intermediate, or Pro pass rubric checks.
- [ ] **Run 14-day pilot cohort of 40 learners & funnel audit** (Community · Standard)
  - Acceptance: Measure module 01 -> 05 completion drop-off across 40 signed-in learners and resolve top 3 tutor prompt failure modes.

---

# JengaPrompts — Production Launch Roadmap

- **Current State:** Hosted Preview -> Full Production
- **Starting Minimum Cohort:** 30 users (30 daily power builders (prompt engineers & founders))
- **Daily Quota Envelope:** 25 runs/compares per builder/day (750 daily calls max).
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
A 30-builder starting cohort produces ~750 A/B prompt evaluations/day—large enough to stress-test variable interpolation and side-by-side diffs within predictable token spend.

## Already Live in Codebase
- Run, A/B Compare, and Optimize modes backed by /api/ai/prompt-studio
- Dynamic {{variable}} interpolation and constraints panel
- Structured JSON diagnostic output on prompt optimization

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Versioned prompt library persistence in Firestore** (Backend · Blocker)
  - Acceptance: Save named prompt revisions (systemPrompt, userPrompt, constraints, variables) under /users/{uid}/saved_prompts with rollback.
- [ ] **Return token counts & latency telemetry on every run** (Backend · High)
  - Acceptance: Expose inputTokens, outputTokens, and durationMs from /api/ai/prompt-studio so Variant A vs Variant B comparisons include cost deltas.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Batch CSV/JSON eval suite runner (up to 25 test cases)** (Product · High)
  - Acceptance: Upload test fixture rows, run Variant A & B concurrently with bounded concurrency, and export pass-rate CSV.
- [ ] **SSE streaming output & one-click PromptSoko draft export** (Infra · Standard)
  - Acceptance: Stream long completions cleanly over Server-Sent Events and publish validated prompts directly to a PromptSoko draft.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Distributed quota & per-user abuse circuit breaker** (Security · Blocker)
  - Acceptance: Enforce Redis sliding-window rate limits (5 req/min burst, 25/day pilot) with clear Retry-After recovery UI.
- [ ] **Verify 30-builder pilot SLA (< 3% 5xx/timeout errors)** (Infra · Standard)
  - Acceptance: Run 7-day pilot across 30 engineers and confirm p95 response latency < 8s and zero leaked prompts.

---

# VizPrompts Studio — Production Launch Roadmap

- **Current State:** Hosted Preview -> Full Production
- **Starting Minimum Cohort:** 25 users (25 designers, brand leads, and visual directors)
- **Daily Quota Envelope:** 15 visual remixes/user/day + 250 MB Storage cap/user.
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
Multimodal image analysis uses larger payloads and token budgets; 25 active visual creators keeps storage bandwidth tight while validating real SVG and image remix quality.

## Already Live in Codebase
- Local preset asset allowlist with path-traversal guard in server.ts
- Multimodal image + directive JSON specification via /api/ai/viz-remix
- Flat SVG layout blueprint extraction & palette swatch display

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Direct Firebase Storage signed upload replacing 12MB JSON base64** (Infra · Blocker)
  - Acceptance: Upload user reference visuals directly to gs://bucket/users/{uid}/viz/ via short-lived signed URLs and validate image magic bytes.
- [ ] **Strict SVG sanitizer on blueprintSvg responses** (Security · Blocker)
  - Acceptance: Strip disallowed tags/attributes (<foreignObject>, event handlers, external hrefs) before rendering AI-returned SVG markup.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Image generation remix pass paired with SVG blueprint** (Backend · High)
  - Acceptance: Add optional visual render output alongside the prompt spec using Imagen / Gemini image generation with 4:3, 16:9, and 1:1 presets.
- [ ] **Saved Remix History & SVG/PNG asset export** (Product · High)
  - Acceptance: Persist remix runs in /users/{uid}/viz_remixes and offer one-click .svg vector + .json token palette downloads.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **30-day ephemeral asset TTL lifecycle policy** (Infra · Standard)
  - Acceptance: Configure GCS/Firebase Storage lifecycle rules purging unsaved temporary uploads after 30 days to cap pilot storage cost.
- [ ] **25-designer critique & brand fidelity benchmark** (Community · Standard)
  - Acceptance: Have 25 designers run 3 brand remixes each and verify >= 85% SVG blueprint validity without broken uploads.

---

# JengaContext — Production Launch Roadmap

- **Current State:** Cloud Beta -> Full Production
- **Starting Minimum Cohort:** 35 users (35 AI app engineers & technical leads)
- **Daily Quota Envelope:** 30 context compiles/engineer/day (~1,050 daily calls max).
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
35 engineers assembling real repo rules and domain docs validates token budgeting accuracy, conflict linting, and multi-stack switching without heavy vector DB infra yet.

## Already Live in Codebase
- Firestore-synced /users/{uid}/context_blocks with ordering, weights, and toggle state
- XML packet compilation, audit findings, and grounded query simulation via /api/ai/context-compile
- Rule-enforced max 4,000 chars per block and 50 blocks per user

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Exact Gemini countTokens meter replacing chars/4 estimate** (Backend · Blocker)
  - Acceptance: Call ai.models.countTokens on enabled blocks so builders see exact pre- and post-compression token counts.
- [ ] **Named multi-project Context Stacks switcher** (Product · High)
  - Acceptance: Group blocks under /users/{uid}/context_stacks/{stackId} so engineers isolate rules across client projects.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Markdown, OpenAPI & README file chunk importer** (Product · High)
  - Acceptance: Allow uploading .md, .txt, or .json files client-side, automatically splitting oversized docs into <= 4,000-char blocks.
- [ ] **Export compiled packets to CLAUDE.md / .cursorrules / JengaPrompts** (Product · Standard)
  - Acceptance: Provide direct one-click export files and handoff payload sync into JengaPrompts system instructions.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Automated rule contradiction regression check** (Security · High)
  - Acceptance: Flag conflicting negative/positive constraints across Critical blocks before deploying the compiled XML packet.
- [ ] **Pilot with 35 engineering teams on production prompts** (Community · Standard)
  - Acceptance: Verify >= 25% median token savings across 35 active stacks with zero Firestore write-rule rejections.

---

# JengaUI — Production Launch Roadmap

- **Current State:** Hosted Preview -> Full Production
- **Starting Minimum Cohort:** 30 users (30 frontend developers & product builders)
- **Daily Quota Envelope:** 20 UI generations/developer/day (600 calls max).
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
30 active UI prototypers validates live sandbox security, TSX quality, and design-token adherence before opening higher-concurrency code synthesis.

## Already Live in Codebase
- Sandboxed iframe live preview with desktop/mobile viewport switching
- Side-by-side React TSX generation and UX rationale notes via /api/ai/jenga-ui
- Starter briefs and Jengo design preset support

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Self-host preview CSS runtime instead of cdn.tailwindcss.com** (Security · Blocker)
  - Acceptance: Eliminate runtime dependency on external Play CDN scripts inside the preview iframe using a bundled local CSS runtime or isolated preview origin.
- [ ] **Hardened HTML sanitizer & strict sandbox attributes** (Security · Blocker)
  - Acceptance: Enforce sandbox='allow-scripts' without allow-same-origin and strip inline on* handlers, javascript: URIs, and external form actions.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Iterative refinement loop ('edit existing UI')** (Backend · High)
  - Acceptance: Send current previewHtml + reactTsx along with user follow-up deltas so builders iterate layouts without regenerating from scratch.
- [ ] **Save generated components & download Vite-ready .tsx** (Product · High)
  - Acceptance: Persist named UI snapshots in /users/{uid}/ui_components and export clean TypeScript files with matching Tailwind v4 imports.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Automated WCAG contrast & keyboard landmark check** (Product · Standard)
  - Acceptance: Run static DOM audit on generated previewHtml reporting missing button labels, low-contrast text pairs, or horizontal overflow.
- [ ] **30-developer production export sign-off** (Community · Standard)
  - Acceptance: Confirm 30 pilot builders export and compile >= 3 generated TSX components each with zero tsc --noEmit errors.

---

# VibeShare KE — Production Launch Roadmap

- **Current State:** Cloud Beta -> Full Production
- **Starting Minimum Cohort:** 60 users (60 Kenyan builders (~15 shipped builds/month))
- **Daily Quota Envelope:** Zero LLM dependency; bounded Firestore queries (limit 50 + cursor pagination).
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
Social feeds feel dead below ~3 new builds/week; 60 verified Kenyan builders across Nairobi, Eldoret, Mombasa, and Kisumu sustains fresh projects and active critique threads.

## Already Live in Codebase
- Public /vibe_projects collection with atomic upvote sync (/upvotes/{uid})
- Live Firestore comment threads (/comments/{commentId}) and owner delete control
- Stack filters and verified-user posting enforcement

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Cursor pagination & sort modes (Newest, Top, By City)** (Backend · Blocker)
  - Acceptance: Replace fixed limit(50) feed with indexed orderBy + startAfter cursor pagination so feeds scale cleanly beyond 50 projects.
- [ ] **Real screenshot upload via Firebase Storage + SafeSearch** (Infra · High)
  - Acceptance: Allow builders to upload project screenshots to Storage with size/MIME caps and automated safe-content check instead of blank thumbnails.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Demo URL sanitization & server link health badge** (Security · Blocker)
  - Acceptance: Validate http/https schemes strictly, prevent phishing redirects, and optionally verify live HTTP 200 status on submission.
- [ ] **Moderation flags & admin takedown workflow** (Community · High)
  - Acceptance: Let signed-in builders flag spam posts/comments into /reports so /admins/{uid} moderators can hide or remove bad actors.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Public builder portfolio drawer (strictly PII-free)** (Product · Standard)
  - Acceptance: Clicking a handle opens the builder's /users/{uid} display profile, shipped projects, and PromptSoko listings without exposing email/phone.
- [ ] **Launch 60-builder Kenya cohort & weekly top-5 digest** (Community · Standard)
  - Acceptance: Recruit 60 makers from Nairobi/Eldoret/Mombasa/Kisumu tech meetups and verify weekly comment response rate >= 70%.

---

# BookShare KE — Production Launch Roadmap

- **Current State:** Cloud Beta -> Full Production
- **Starting Minimum Cohort:** 50 users (50 readers (10 active members per regional hub))
- **Daily Quota Envelope:** Zero LLM dependency; transactional Firestore borrow state checks.
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
Physical book swaps fail if neighborhood shelves are empty; 10 active readers & >= 8 books per hub across Kilimani, Westlands, CBD, Mombasa, and Kisumu ensures weekly liquidity.

## Already Live in Codebase
- Public /physical_books collection with hub, category, and availability filters
- Tiered Firestore rules separating owner edits, verified borrow, and borrower/owner return
- Owner remove action and local borrower identification

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Two-step swap handshake (Requested -> Handed Over -> Returned)** (Backend · Blocker)
  - Acceptance: Prevent instant silent checkouts by requiring owner/custodian handover confirmation and borrower pickup acknowledgement.
- [ ] **14-day due date stamp & overdue alert trigger** (Backend · High)
  - Acceptance: Record dueAt timestamp on handover and dispatch reminder emails 48h before due date via private contact channel.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **ISBN / OpenLibrary autofill for book listings & cover photos** (Product · High)
  - Acceptance: Fetch verified book title, author, and cover image by ISBN when adding physical copies, stored safely without fragile external hotlinks.
- [ ] **Private owner-borrower pickup coordination thread** (Security · Blocker)
  - Acceptance: Create /physical_books/{id}/handoff_messages readable ONLY by ownerId, borrowerId, and designated hub custodian.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Appoint 5 regional Hub Custodians for physical shelf verification** (Community · High)
  - Acceptance: Assign custodian badges for Kilimani, Westlands, CBD, Mombasa, and Kisumu to verify physical drop-off points and condition.
- [ ] **Validate 50-member circular swap cycle (20+ completed returns)** (Community · Standard)
  - Acceptance: Complete 20 physical lend-and-return cycles across the 5 hubs with > 95% on-time return rate before opening citywide.

---

# BunifuAgent — Production Launch Roadmap

- **Current State:** Hosted Preview -> Full Production
- **Starting Minimum Cohort:** 25 users (25 solo founders & creative operations leads)
- **Daily Quota Envelope:** 12 full workflow runs/founder/day (300 agent plans max).
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
Multi-step agent workflows execute complex tool planning and multi-document outputs; starting with 25 founders limits blast radius while proving real cross-tool execution.

## Already Live in Codebase
- Structured 4-step plan generator via /api/ai/bunifu-agent
- Role presets and local step completion checklist
- JSON schema output with tool recommendations and draft deliverables

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Persist agent runs & step states to Firestore** (Backend · Blocker)
  - Acceptance: Save every generated plan and step checkbox in /users/{uid}/agent_runs/{runId} so multi-day launches resume cleanly across logins.
- [ ] **Explicit human-in-the-loop confirmation for cross-tool writes** (Security · Blocker)
  - Acceptance: Require user confirmation before any BunifuAgent step writes drafts to PostiFlow, JengaContext, or KahawaPay.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Executable step connectors across JengaForge workspaces** (Product · High)
  - Acceptance: Add working 'Execute in Workspace' actions dispatching deliverables straight into JengaPrompts, JengaUI, or PostiFlow queues.
- [ ] **Async job queue & step retry beyond 45s HTTP timeout** (Infra · High)
  - Acceptance: Offload long multi-step deliverables to an async worker queue with step-level progress polling and idempotent retries.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Export briefs to Markdown, GitHub Issues & Notion** (Product · Standard)
  - Acceptance: Download structured execution briefs (.md) or copy formatted task checklists cleanly.
- [ ] **25-founder 7-day launch sprint validation** (Community · Standard)
  - Acceptance: Track 25 founders executing >= 1 end-to-end 4-step sprint inside JengaForge with >= 80% step completion accuracy.

---

# DataMambo — Production Launch Roadmap

- **Current State:** Cloud Beta -> Full Production
- **Starting Minimum Cohort:** 40 users (40 active creators tracking 3+ distribution channels)
- **Daily Quota Envelope:** 10 AI diagnostics/creator/day + scheduled nightly metric sync.
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
40 multi-channel creators generates 120+ active channel streams—minimum critical mass to benchmark Kenyan/global CTR and conversion drop-off medians accurately.

## Already Live in Codebase
- Firestore-persisted /users/{uid}/channels metrics table with CSV export
- Calculated CTR & CVR KPI strip and horizontal distribution bars
- AI bottleneck diagnosis & 7-day experiment generator via /api/ai/datamambo

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Validated CSV/XLSX bulk import parser for platform exports** (Product · Blocker)
  - Acceptance: Accept native analytics CSV exports from X, LinkedIn, TikTok, and YouTube with column mapping and schema validation.
- [ ] **Channel delete, edit & historical time-series snapshots** (Backend · High)
  - Acceptance: Store dated snapshots under /users/{uid}/channel_snapshots/{yyyymmdd} to render 7-day and 30-day delta trendlines.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Read-only OAuth connectors (YouTube Data API & LinkedIn/X)** (Backend · High)
  - Acceptance: Refresh authorized channel impressions and clicks automatically on a 24h schedule using encrypted OAuth tokens.
- [ ] **UTM attribution bridge linking PostiFlow posts to KahawaPay sales** (Backend · High)
  - Acceptance: Match UTM campaign tags across PostiFlow links and settled KahawaPay orders to compute real conversion ROI per platform.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Weekly anomaly digest for > 15% CTR or conversion drops** (Infra · Standard)
  - Acceptance: Send automated weekly summary highlighting the #1 winning channel and biggest conversion leak for opted-in creators.
- [ ] **Verify telemetry accuracy across 40 multi-channel creators** (Community · Standard)
  - Acceptance: Confirm CSV import + OAuth sync totals match native platform dashboards within +/- 1% across 40 accounts.

---

# KahawaPay — Production Launch Roadmap

- **Current State:** Demo Simulation -> Full Production
- **Starting Minimum Cohort:** 25 users (25 vetted Kenyan creators (targeting 100 settled tx/month))
- **Daily Quota Envelope:** Zero LLM dependency; strict idempotent webhook + ledger reconciliation.
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
Real money rails demand tight KYC and reconciliation controls; launching with 25 vetted creators processing ~4 payments/month each lets ops verify every M-Pesa Daraja callback and payout.

## Already Live in Codebase
- Firestore /users/{uid}/payment_links and immutable demo ledger schema
- KES/USD pricing inputs with rail selection (M-Pesa + Card, STK, Card/Apple Pay)
- CSV ledger export & client-side checkout preview

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Safaricom M-Pesa Daraja STK Push & signed callback endpoint** (Backend · Blocker)
  - Acceptance: Implement /api/payments/mpesa/stk and callback verification querying Daraja TransactionStatus before marking ledger Settled.
- [ ] **Card / Apple Pay gateway webhook (Paystack / Flutterwave / Stripe)** (Security · Blocker)
  - Acceptance: Verify HMAC webhook signatures server-side and enforce idempotency keys so duplicate callbacks never double-credit balances.
- [ ] **Lock /ledger writes strictly to Admin SDK / Cloud Functions** (Security · Blocker)
  - Acceptance: Remove client allow create on /users/{uid}/ledger in firestore.rules once live payment webhooks go active so clients cannot forge settlements.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Public shareable buyer checkout route (/pay/{linkSlug})** (Product · Blocker)
  - Acceptance: Allow unauthenticated buyers to open a creator payment link, enter M-Pesa phone or card, and receive an emailed receipt.
- [ ] **Creator KYC verification & automated KES payout sweeps** (Infra · High)
  - Acceptance: Verify creator ID/Till/Paybill details in /users/{uid}/private/info and reconcile net payouts after processing fees.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Close 100 live KES & Card transactions across 25 founding creators** (Community · Standard)
  - Acceptance: Complete 100 real sandbox -> production transactions with 100% ledger-to-bank reconciliation and automated failure alerts.

---

# PostiFlow — Production Launch Roadmap

- **Current State:** Cloud Beta -> Full Production
- **Starting Minimum Cohort:** 35 users (35 creators shipping 4+ campaigns/week (~140 posts/week))
- **Daily Quota Envelope:** 15 repurpose generations/creator/day + scheduled worker cron.
- **Completion:** 0/6 milestones (0%)

## Why This Starting Cohort
140 scheduled dispatches/week provides sufficient job-queue throughput to validate timezone accuracy (Africa/Nairobi EAT), OAuth token refresh, and retry handling.

## Already Live in Codebase
- Firestore-synced 4-stage pipeline (Idea -> Drafting -> Channel Ready -> Shipped)
- Multi-channel AI repurposer (X thread, LinkedIn, Video Script, Newsletter) via /api/ai/postiflow
- Direct queue action from repurposed drafts into Funnel pipeline

## Phase 1 · Core & Security
Hardening persistence, quotas, auth boundaries, and schema checks before inviting the pilot cohort.

- [ ] **Persist generated 4-channel draft variants inside FunnelItem** (Backend · Blocker)
  - Acceptance: Save edited xThread, linkedinPost, shortVideoScript, and newsletterBlurb fields directly in Firestore so drafts survive reloads.
- [ ] **Timezone-aware EAT scheduler & card delete/edit controls** (Product · High)
  - Acceptance: Replace freeform scheduledFor text with ISO timestamp picker defaulted to Africa/Nairobi (UTC+3) plus full card editing.

## Phase 2 · Live Integrations
Replacing simulated payments, local arrays, or external CDNs with verified production APIs and webhooks.

- [ ] **Direct OAuth publishing APIs (X, LinkedIn, Beehiiv/Resend)** (Backend · Blocker)
  - Acceptance: Publish approved Channel Ready drafts natively via encrypted user OAuth tokens and transition cards automatically to Shipped.
- [ ] **Cloud Scheduler / worker queue with dead-letter retries** (Infra · High)
  - Acceptance: Execute scheduled dispatches within +/- 60s of target time, retry transient 5xx responses 3x, and alert creator on permanent failure.

## Phase 3 · Cohort Launch & Telemetry
Moderation, alerting, SLA checks, and onboarding playbooks for the starting minimum user cohort.

- [ ] **Auto-append UTM campaign parameters for DataMambo tracking** (Product · Standard)
  - Acceptance: Automatically decorate ctaLink URLs per channel (?utm_source=x&utm_campaign=...) before publishing.
- [ ] **Validate 140 scheduled dispatches/week for 35 pilot creators** (Community · Standard)
  - Acceptance: Achieve >= 99% on-time dispatch rate across 2 consecutive weeks for the 35-creator launch group.

---

# Thumbnail Safi — Production Launch Roadmap

- **Current State:** Shipped (Local-First) -> Full Production
- **Starting Minimum Cohort:** 0 server seats required (local browser canvas/PNG export; optional pilot of 25 video creators for preset validation)
- **Daily Quota Envelope:** Zero backend or AI quota required; all image cropping, text wrapping, and PNG export run locally.

## Already Live in Codebase
- Centered 16:9 crop layout helper (`src/lib/thumbnailLayout.ts`)
- Local PNG preview/export and creator metadata drafting (`src/lib/thumbnailCreatorMetadata.ts`)

## Phase 1 · Core & Security
- [ ] **File size, MIME, and canvas dimension guards** (Security · High)
  - Acceptance: Reject oversized/corrupt uploads cleanly with accessible inline feedback and no browser crash on mobile.

## Phase 2 · Live Integrations
- [ ] **Optional preset export/import JSON schema** (Product · Standard)
  - Acceptance: Allow creators to back up and reload custom headline/layout presets locally without server storage.

## Phase 3 · Cohort Launch & Telemetry
- [ ] **Mobile touch and font-loading verification** (Product · Standard)
  - Acceptance: Verify crisp PNG text rendering on iOS Safari and Android Chrome across 25 creator exports.

---

# Workflow Stacks — Production Launch Roadmap

- **Current State:** Shipped (Local-First) -> Full Production
- **Starting Minimum Cohort:** 0 server seats required (local JSON checklist builder; optional pilot of 25 builders for stack template sharing)
- **Daily Quota Envelope:** Zero backend or AI quota required; stack creation, reordering, import, and export run locally.

## Already Live in Codebase
- Versioned v1 JSON stack import/export with validation (`src/lib/workflowStackFile.ts`)
- Ordered checklist builder across JengaForge workspaces (`src/components/sections/WorkflowStacks.tsx`)

## Phase 1 · Core & Security
- [ ] **Strict v1 import validation & schema tests** (Security · Blocker)
  - Acceptance: Reject wrong versions, duplicate or unknown steps, and oversized JSON files (covered in `tests/workflow-file-and-thumbnail-metadata.test.ts`).

## Phase 2 · Live Integrations
- [ ] **Optional starter templates bundle** (Product · Standard)
  - Acceptance: Offer curated read-only starter checklists mapped to valid workspace IDs.

## Phase 3 · Cohort Launch & Telemetry
- [ ] **Cross-device round-trip verification** (Community · Standard)
  - Acceptance: Confirm export → share → import preserves exact stage order across desktop and mobile browsers.
