# Security notes

## Historical Google API key

A Google / Firebase web API key was committed in `firebase-applet-config.json`
in git history (initial scaffold through the December 8 preview work). The file
was removed from the tree on December 8, 2026. Current configuration reads only
`VITE_FIREBASE_*` environment variables.

The historical key remains recoverable from git history. This repository cannot
rotate it.

**Owner action:** In Google Cloud / Firebase, rotate or restrict the leaked web
API key for project `gen-lang-client-0776312109` (and any copied keys). Limit
the replacement key to the intended Firebase APIs and HTTP referrers. Do not
reuse the historical key in Vercel, Firebase Hosting, or local `.env` files.

## Current secret handling

- Browser Firebase identifiers belong in untracked environment variables only.
- `GEMINI_API_KEY` is server-only and must never use a `VITE_` prefix.
- Do not commit `.env` files, service-account JSON, or `firebase-applet-config.json`.

## Data isolation

Production Firestore rules allow a verified Google user to read and write only
`/users/{theirUid}/context_blocks/{blockId}`. Waitlist signups are create-only
and cannot be listed or read by clients. Firebase Storage is unused; Storage
rules deny all reads and writes.
