# JengaForge 2.0 production

This is a separate application from the original JengaForge catalog. Do not
change that project's Firebase rules, domains, or deployment settings. The
Vercel staging environment and its Firebase database are also separate.

The first production release is a public beta. Visitors can explore the
workspaces without an account. Verified Google accounts can persist private
JengaContext blocks. The other workspaces are local examples and demos. Hosted
AI, community publishing, marketplace settlement, and real payments are off.

## Build and verify

Set the Vite production variables in a local untracked environment or release
host: `VITE_FIREBASE_RELEASE=production`, `VITE_FIREBASE_PROJECT_ID=jengaforge-v2-production`,
`VITE_FIREBASE_AUTH_DOMAIN=jengaforge-v2-production.firebaseapp.com`, and the
production web app's `VITE_FIREBASE_APP_ID` and `VITE_FIREBASE_API_KEY`.
Use only the web app's public client identifiers, never a service account key.
Do not populate these values in Vercel staging.

With Node 24 and Java 21:

```sh
sh scripts/vercel-install.sh
npm run lint
npm test
npm run build
npx --yes firebase-tools@15.38.1 emulators:exec --only firestore \
  --project demo-jengaforge-production --config firebase.production.json \
  "node tests/firestore-production-smoke.mjs"
```

Verify the build and checkout SHA, Google provider and exact approved host,
the web key's intended API scope, and a completely separate production
Firestore database and rule set. Deploy rules only to the verified project:

```sh
firebase deploy --only firestore:rules,storage \
  --project jengaforge-v2-production --config firebase.production.json
```

Production rules also allow create-only waitlist signups at
`/waitlist_signups/{id}` and deny client reads. Storage is unused and must stay
deny-all. After deploy, confirm user B cannot read user A's context blocks.

For Firebase Hosting, use the tested production build and this repo's dedicated
config. The site is static; hosted inference and server-side API functions are
not deployed there.

```sh
firebase deploy --only hosting \
  --project jengaforge-v2-production --config firebase.production.json
```

Before announcing, open the actual release as a guest and use authorized test
accounts to verify sign-in, add/reload/delete a disposable context block, and
verify separation between accounts and the signed-out UI. Check mobile and
the privacy link. Do not move the original catalog domain or reuse preview
data. Keep only the fresh production release and the existing protected preview.
