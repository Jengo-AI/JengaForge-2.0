# JengaForge 2.0: suite integration audit

This is a behavior-level integration into JengaForge 2.0, not a merge of fourteen codebases. Each standalone application keeps its backend, data, configuration and deployment. SafariLearn and PostiFlow already appear in 2.0, but are not among the 14 reference applications below.

| Reference application | Source inspected | Integrated in this release | Do not carry over / later gate |
| --- | --- | --- | --- |
| [JengaPrompts](https://github.com/Jengo-AI/jengaprompts-beta) | `src/lib/generate.ts` | Local media-specific briefs and deterministic formatting | No client-side provider keys |
| [JengaPrompts Pro](https://github.com/Jengo-AI/jengaprompts-pro-2) | `client/src/App.tsx`, `client/src/pages/PromptArchitectGuide.tsx`, `drizzle/schema.ts` | Guided structure for a reusable prompt brief | Owner-scoped immutable history, compare and restore next; no shared DB |
| [VizPrompts Studio reference (VizPrompts OS)](https://github.com/Jengo-AI/VizPrompts-OS) | `types.ts`, `components/WorkflowStudio.tsx` | Structured Visual DNA, editable prompt and versioned JSON | No in-memory cloud sessions or model confidence scores |
| [VizPrompts Studio Pro](https://github.com/Jengo-AI/VizPrompts-Studio-Pro) | `hooks/useStudio.ts`, `App.tsx` | Separate portable remix brief with image/video target; no source media in export | Bounded local video frame extraction and provider-specific adapters next |
| [JengaForge](https://github.com/Jengo-AI/JengaForge) | `services/stackService.ts`, `components/GlobalSearchModal.tsx`, `firestore.rules` | Workflow Stacks: pick ordered workspace tools and export JSON | No cross-project data; searchable provider catalog and private cloud stacks remain separate |
| [JengaUI](https://github.com/Jengo-AI/JengaUI) | `src/pages/Tokens.tsx`, `server/validation.ts` | Design tokens with validation and CSS, Tailwind v4 and JSON outputs | No active execution of generated HTML/CSS or accessibility compliance claims |
| [JengaContext](https://github.com/Jengo-AI/JengaContext) | `server/storage.ts`, `services/layerService.ts` | Ordered local compiler, four export formats | No server filesystem, dependencies or key storage copied |
| [DataMambo](https://github.com/Jengo-AI/DataMambo) | `api/_lib/auth.ts`, `api/_lib/platform-write.ts` | Clearly labelled workspace/demo metrics and comparison, no invented metrics on new rows | Verified platform connectors, immutable sourced history and shared quota remain separate |
| [PromptSoko](https://github.com/Jengo-AI/promptsoko) | `server.ts`, `src/services/paymentService.ts` | Filtered catalog, sorting and clean empty results | Keep checkout demo-only; paid content needs server-side entitlements |
| [Thumbnail Safi](https://github.com/Jengo-AI/Thumbnail-Safi) | `components/Results/ThumbnailCard.tsx`, `components/Results/MetadataPanel.tsx` | Browser-local photo crop, title layout and 1280 × 720 PNG export | No upload, CTR claim, title automation or live A/B measurement |
| [KahawaPay](https://github.com/Jengo-AI/Kahawa-Pay) | `backend/paymentRateLimit.ts`, `backend/paymentRecoveryTriage.ts`, `tests/payment-integrity.test.ts` | Reaffirmed checkout/ledger simulation boundary. No payment changes. | Shared limits, reconciliation, signed provider evidence and review before any live payment |
| [Bunifu Agent](https://github.com/Jengo-AI/BunifuAgent) | `server/security/firebaseRuntime.ts`, `server/persistence/tenantRepository.ts`, `server/agent/run.ts` | No agent runtime changes | Scoped persistence and bounded run states; keep hosted AI off until shared quota and real preview auth pass |
| [BookShareKE](https://github.com/Jengo-AI/BookShareKE) | `hooks/useOnlineStatus.ts`, `components/ErrorBoundary.tsx`, `lib/firestoreService.ts` | Browser connectivity notice and per-workspace error recovery | No loan logic or database migration |
| [VibeShareKE](https://github.com/Jengo-AI/VibeShare-KE) | `components/ErrorBoundary.tsx`, `utils/firestoreErrors.ts`, `api/_lib/ai.ts` | Per-workspace retry without tearing down the entire shell | No social/payout rules, provider key or account imports |

## Release boundaries

- No new hosted inference, payments, social posting or remote asset processing.
- No Firebase change or migration. Local exports remain local; stack ordering is retained while navigating within the current app session, not synced or shared.
- This release does not replace the separately protected Firebase/Vercel preview PR or claim its Google sign-in/persistence is verified.
- Next release: scope saved assets to the authenticated owner, verify save/reopen/delete on isolated preview, then add real history and private workflow sharing. Keep fixtures and measured activity visibly separate.
