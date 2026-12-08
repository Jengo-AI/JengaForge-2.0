# JengaForge 2.0 Vercel preview

This repository is the suite prototype, not the original JengaForge catalog.
Use the dedicated `jengaforge-v2-preview` Vercel project (Vite, Node 24,
preview protection enabled) and the separate `jengaforge-v2-preview` Firebase
project. Never change DNS, database rules, or environment variables for the
original catalog or JengaForge Next. Do not promote this deployment.

1. Build with the pinned Bun lockfile. Vercel serves Vite's `dist/` and the
   small functions under `api/` separately. A GET to `/api/health` must return
   uncached JSON with `aiConfigured: false`; POST to any `/api/ai/*` must
   return a JSON 503. Hosted AI stays unavailable on the Vercel path until
   shared rate limits and a budget are verified. Checkout stays simulated.
2. Use the dedicated Firebase web app's restricted public configuration.
   Set `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_AUTH_DOMAIN`,
   `VITE_FIREBASE_API_KEY`, and `VITE_FIREBASE_APP_ID` in Vercel **Preview**
   only. These are browser identifiers, not service credentials. Leave them
   blank to run the app without cloud sync. A change requires a fresh build.
3. Use the dedicated project's default database in Johannesburg and its Google
   sign-in provider. Do not enable analytics, paid billing, or public test
   rules. Rules also restrict direct Firebase access to the verified owner’s
   Google account; Vercel authentication is an independent first gate.
4. Add only the intended stable preview hostname to Firebase Authentication's
   authorized domains. Do not authorize a wildcard or expose the app to
   public users. Confirm Firebase web-key API restrictions match the Firebase
   services used and exclude Gemini.
5. Before sharing the preview, verify the browser loads the UI, auth shows the
   expected project, and the owner can save, reload and delete a disposable
   JengaContext block. Check that signed-out/non-owner reads and writes are
   denied. Delete test data separately from any real owner content.

## Firestore emulator check

With Java 21 and Node 24, run:

```sh
npx --yes firebase-tools@15.38.1 emulators:exec --only firestore --project demo-jengaforge-v2 "node tests/firestore-preview-smoke.mjs"
```

The check uses the local emulator only. No live account or credentials are needed.
