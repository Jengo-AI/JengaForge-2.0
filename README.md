# JengaForge

**JengaForge** is a construction-grade AI toolbox in the **Bunifu Suite**, built around the Swahili verb *jenga* (to build, to construct). It consolidates 12 integrated workspaces for learning AI, engineering prompts and context, remixing visuals, generating interfaces, coordinating autonomous tasks, sharing local builds and physical books, analyzing creator metrics, and collecting payments.

---

## Documentation Index

| Document | Scope |
|---|---|
| [`DESIGN.md`](./DESIGN.md) | Jengo AI Design Language v1.0 tokens, typography, hazard stripe, component anatomy, and voice rules |
| [`docs/SYSTEM_DESIGN.md`](./docs/SYSTEM_DESIGN.md) | Full-stack Express + Vite architecture, cross-suite state flow, Gemini API gateway, and security boundaries |
| [`docs/PRODUCTION.md`](./docs/PRODUCTION.md) | First Firebase-backed production release and isolation checks |
| [`docs/VERCEL_PREVIEW.md`](./docs/VERCEL_PREVIEW.md) | Protected Vercel deployment and isolated Firebase setup |
| [`docs/API_REFERENCE.md`](./docs/API_REFERENCE.md) | Request/response contracts and error codes for `/api/health` and `/api/ai/*` endpoints |
| [`docs/ROADMAPS.md`](./docs/ROADMAPS.md) | Workspace production launch milestones and pilot cohort plans (Markdown-only, not rendered in the web app) |

---

## The 14 Workspaces

| # | Workspace | Stage | Purpose | AI / State Backing |
|---|---|---|---|---|
| 01 | **PromptSoko** | Build | Prompt & agent skill marketplace | Cross-suite state + simulated KahawaPay ledger |
| 02 | **SafariLearn** | Build | Beginner-to-Pro AI curriculum | Progress tracking + `/api/ai/safari-tutor` |
| 03 | **JengaPrompts** | Build | Prompt engineering & A/B studio | `/api/ai/prompt-studio` (`run`, `compare`, `optimize`) |
| 04 | **VizPrompts Studio** | Build | Visual-to-visual remix studio | Multimodal `/api/ai/viz-remix` + SVG blueprint |
| 05 | **JengaContext** | Build | Context stack compiler & auditor | Private account sync in production + local export |
| 06 | **JengaUI** | Build | UI/UX generator & TSX exporter | `/api/ai/jenga-ui` + sandboxed `iframe` preview |
| 07 | **VibeShare KE** | Connect & Ship | Vibecoded & AI project network | Stateful feed, upvotes, and comment threads |
| 08 | **BookShare KE** | Connect & Ship | Physical book hubs across Kenya | Hub filtering & peer swap tracking |
| 09 | **BunifuAgent** | Connect & Ship | Creativity & productivity agent | `/api/ai/bunifu-agent` 4-step execution plans |
| 10 | **DataMambo** | Grow & Get Paid | Social media metrics analyzer | Tabular metrics + `/api/ai/datamambo` |
| 11 | **KahawaPay** | Grow & Get Paid | Creator payment links & ledger | Simulated checkout previews + demo KES ledger |
| 12 | **PostiFlow** | Grow & Get Paid | Content distribution funnel | 4-stage pipeline + `/api/ai/postiflow` |
| 13 | **Thumbnail Safi** | Build | Local 16:9 thumbnail preview & PNG export | Local-only browser canvas & metadata drafting |
| 14 | **Workflow Stacks** | Connect & Ship | Reusable creator workflow checklists | Local v1 JSON import/export |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Backend:** Node.js, Express 4 (`server.ts`), Vite middleware in development
- **AI SDK:** `@google/genai` (server-side only) with an explicitly configured model
- **Build & Tooling:** Vite 8, `tsx`, TypeScript (`tsc --noEmit`)

---

## Environment Variables

The [Vercel preview](./docs/VERCEL_PREVIEW.md) does not enable hosted AI.
For a separately configured, single-instance
preview, set `ENABLE_HOSTED_AI=true`, `FIREBASE_AUTH_PROJECT_ID` (the client
Auth project's ID), `GEMINI_MODEL` (a model verified for the account), and the
server-only `GEMINI_API_KEY`. The server requires a verified Firebase ID token
and caps requests at 10 per user and 50 total per UTC day, per process.
Use shared quota controls and verify live Auth/model behavior before scaling.

KahawaPay checkout and PromptSoko unlocks in this repository are simulations.
There is no live payment provider. Deploy the matching Firestore rules **only**
to the intended V2 preview project after emulator verification. Do not point this
preview at the existing JengaForge catalog's Firebase project.

## Local Development & Scripts

```bash
# Install locked dependencies (Bun 1.4.5, Node 24)
bun ci

# Start full-stack Express + Vite dev server on port 3000
npm run dev

# Typecheck and test
npm run lint
npm test

# Build production client bundle into dist/
npm run build

# Start production server
NODE_ENV=production npm start
```

---

## Repository Structure

```text
.
├── server.ts                          # Express server, Vite middleware, and /api/ai/* routes
├── index.html                         # HTML shell & Google Fonts (Space Grotesk, Inter, JetBrains Mono)
├── metadata.json                      # Applet metadata & server-side Gemini capability declaration
├── DESIGN.md                          # Jengo AI Design Language v1.0 specification
├── docs/
│   ├── SYSTEM_DESIGN.md               # Architecture, state topology, security & deployment
│   └── API_REFERENCE.md               # REST endpoint contracts & schemas
└── src/
    ├── index.css                      # Tailwind v4 theme tokens & hazard stripe utilities
    ├── main.tsx                       # React entrypoint
    ├── App.tsx                        # Suite router & shared cross-tool state
    ├── types/jenga.ts                 # Shared TypeScript interfaces
    ├── data/seedData.ts               # Seed catalogs, curriculum, metrics & hubs
    ├── assets/images/                 # Generated static visual assets
    └── components/
        ├── JengoIcons.tsx             # Flat line-based construction motif SVG icons
        ├── ShellLayout.tsx            # Sidebar + 3-zone top bar shell
        └── sections/                  # All 12 workspace modules + OverviewHub
```
