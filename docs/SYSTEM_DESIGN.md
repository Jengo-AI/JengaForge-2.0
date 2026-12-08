# JengaForge — System Design

## 1. Architectural Overview

JengaForge is a production full-stack web application combining a hardened Express 4 gateway (`server.ts`), Google Gemini AI orchestration (`@google/genai`), Firebase Authentication, and persistent multi-user Firestore storage (`firebase-blueprint.json` + `firestore.rules`).

```text
+-----------------------------------------------------------------------+
|                         Browser (React 19 SPA)                        |
|                                                                       |
|  ErrorBoundary -> FirebaseProvider (Google Auth + Split PII Profile)  |
|   ├── ShellLayout (264px Sidebar + 3-Zone Header + Auth Controls)     |
|   ├── Cloud-Synced Community Collections (onSnapshot + writeBatch)    |
|   │     ├── /prompt_listings  (PromptSoko Marketplace)                |
|   │     ├── /vibe_projects    (+ /upvotes & /comments subcollections) |
|   │     └── /physical_books   (BookShare KE Hubs)                     |
|   ├── User-Scoped Cloud Collections (/users/{uid}/...)                |
|   │     ├── /owned_skills, /safari_progress, /context_blocks          |
|   │     └── /channels, /payment_links, /ledger, /funnel_items         |
|   └── AI-Backed Studios -> POST /api/ai/*                             |
+----------------------------------│------------------------------------+
                                   │ HTTPS / JSON
          ┌────────────────────────┴────────────────────────┐
          ▼                                                 ▼
+-----------------------------------+     +-----------------------------+
|   Express Gateway (server.ts)     |     |   Cloud Firestore + Auth    |
|  - Helmet HTTP security headers   |     |  - Zero-Trust rules         |
|  - Sliding-window rate limiter    |     |  - Verified email writes    |
|  - Zod schema validation          |     |  - Split public/private PII |
|  - Request ID + latency logging   |     |  - Atomic writeBatch sync   |
|  - Timeout & retry wrapper        |     +-----------------------------+
+-----------------│-----------------+
                  │ process.env.GEMINI_API_KEY
                  ▼
+-----------------------------------+
|        Google Gemini API          |
+-----------------------------------+
```

---

## 2. Subsystems & Responsibilities

### 2.1 Authentication & Persistent Data (`src/contexts/FirebaseContext.tsx`, `src/lib/jengaStore.ts`)

- **Authentication:** Google Sign-In via `signInWithPopup` managed by `FirebaseProvider`. Public community catalogs load immediately in read-only mode, while mutations prompt Google Sign-In so every record has a verified owner.
- **PII Isolation:** Public display profiles live at `/users/{uid}`, while email and phone fields are isolated at `/users/{uid}/private/info` readable only by the owner or verified admin.
- **Atomic Cross-Document Writes:**
  - **PromptSoko Demo Unlock:** Atomically writes `/users/{uid}/owned_skills/{listingId}`, appends a simulated entry to `/users/{uid}/ledger/{txId}`, and increments `sales` by `1` on `/prompt_listings/{listingId}`.
  - **VibeShare KE Upvote:** Atomically creates/deletes `/vibe_projects/{projectId}/upvotes/{uid}` alongside `upvotes ±1` on the parent project.
  - **KahawaPay Simulation:** Atomically increments `paymentsCount` on `/users/{uid}/payment_links/{linkId}` and writes an immutable demo entry to `/users/{uid}/ledger/{txId}`.
- **Error Handling & Recovery:** Every Firestore read, write, and `onSnapshot` listener passes errors through `handleFirestoreError()` (`src/lib/firebase.ts`) and renders cleanly via `ErrorBoundary` (`src/components/ErrorBoundary.tsx`).

### 2.2 Hardened AI Gateway (`server.ts`)

- **HTTP Security:** `helmet` sets defensive HTTP headers while staying compatible with AI Studio preview frames and `JengaUI`'s sandboxed `iframe` preview.
- **Rate Limiting:** Hosted AI requires verified Firebase sign-in and is disabled by default. The single-instance preview allows 10 requests per account and 50 total per UTC day with `429` and `Retry-After`. Use shared counters before horizontal scaling.
- **Schema Validation:** Every AI route validates payloads with `zod` (`max` lengths, strict enums, MIME allowlists) before calling Gemini.
- **Resilience:** The Gemini SDK uses a 45-second request timeout with no automatic retry. Upstream errors are not forwarded verbatim.
- **Path Traversal Guard:** `VizPrompts Studio` restricts preset image reads strictly within `src/assets/images/` using `path.resolve` and trailing `path.sep` checks.
- **Graceful Shutdown & Observability:** Attaches `X-Request-Id` (`crypto.randomUUID()`), logs JSON request telemetry (`method`, `path`, `status`, `durationMs`), and drains HTTP connections cleanly on `SIGTERM`/`SIGINT`.

---

## 3. Runtime & Deployment Modes

| Mode | Command | Behavior |
|---|---|---|
| **Development** | `npm run dev` (`tsx server.ts`) | Express mounts `vite.middlewares` on port `3000` |
| **Typecheck** | `npm run lint` (`tsc --noEmit`) | Verifies strict TypeScript compilation |
| **Rules Lint** | `./node_modules/.bin/eslint firestore.rules` | Validates Firestore rules against `@firebase/eslint-plugin-security-rules` |
| **Build** | `npm run build` (`vite build`) | Bundles client to `dist/` and copies `src/assets` |
| **Production** | `NODE_ENV=production npm start` | Node 22 serves `dist/` with `7d` cache headers + `/api/*` gateway |
