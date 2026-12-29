# JengaForge 2.0 launch checklist

This is the separate JengaForge 2.0 beta, not the original catalog. Do not
deploy from this checklist automatically. Do not change billing.

## Ready in this repository

- Guest toolbox, local workspace flows, and public creator guides.
- Google sign-in for verified accounts, with JengaContext cloud sync isolated
  per user.
- First-visit onboarding and empty / error states for context sync.
- Demo labels on KahawaPay checkout and PromptSoko unlocks. No live payment
  provider is wired.
- Waitlist form with consent text, stored in Firestore `waitlist_signups`.
- Firebase client config loaded from environment variables.
- Deny-all Storage rules, because this app does not use Storage.
- Production Firestore rules tests for two-account isolation and waitlist
  create-only writes.

## Blocked until owner action

- Production Firebase Hosting launch of `jengaforge-v2-production`.
- Custom domain and DNS.
- Hosted Gemini inference (requires a verified server, Auth project, quota,
  and `GEMINI_API_KEY`).
- Live KahawaPay / PromptSoko payments. Keep these labeled demo.
- Community publishing on the public beta.
- App Check or another abuse control for the public waitlist.

## Owner actions

1. **Rotate or restrict the historical Google API key** that was committed in
   `firebase-applet-config.json`. See [SECURITY.md](./SECURITY.md). Restrict the
   replacement web key to the dedicated V2 Firebase project, required APIs, and
   approved hosts.
2. **Configure production Firebase** for `jengaforge-v2-production`: Auth
   authorized domains, Google provider, production web app env vars, and deploy
   `infrastructure/firestore.production.rules` plus deny-all Storage rules.
   Confirm the isolated Johannesburg database is the one this beta uses.
3. **Set the production domain** only after the Hosting site, Auth domains, and
   privacy page are verified. Do not move the original catalog domain.
4. After rules deploy, submit one waitlist signup and confirm a second account
   cannot read `/users/{uid}/context_blocks` or `/waitlist_signups`.
5. Keep Vercel preview protection on. Do not enable hosted AI or live payments
   on preview.

## Verification before announcing

- `npm run lint`, `npm test`, and `npm run build` pass.
- Production Firestore emulator smoke test passes.
- Guest can complete onboarding, open JengaContext, and see demo payment labels.
- Signed-in test accounts can save, reload, and delete a disposable context
  block, and cannot read each other's blocks.
- Waitlist rejects missing consent and duplicate public reads.
