import assert from "node:assert/strict";
import test from "node:test";
import health from "../api/health.ts";
import aiUnavailable from "../api/ai-unavailable.ts";
import { resolveFirebaseOptions } from "../src/lib/firebase-config.ts";

test("Vercel health and disabled AI return uncached JSON", async () => {
  const ready = health(new Request("https://preview.invalid/api/health"));
  assert.equal(ready.status, 200);
  assert.equal(ready.headers.get("cache-control"), "no-store");
  assert.deepEqual(await ready.json(), { status: "ok", suite: "JengaForge 2.0", aiConfigured: false });
  const unavailable = aiUnavailable(new Request("https://preview.invalid/api/ai/prompt-studio", { method: "POST" }));
  assert.equal(unavailable.status, 503);
  assert.match((await unavailable.json()).error, /disabled/);
  assert.equal(aiUnavailable(new Request("https://preview.invalid/api/ai/prompt-studio")).status, 405);
});

test("Firebase initializes only with explicit, matching dedicated-project config", () => {
  const env = {
    VITE_FIREBASE_PROJECT_ID: "jengaforge-v2-preview",
    VITE_FIREBASE_AUTH_DOMAIN: "jengaforge-v2-preview.firebaseapp.com",
    VITE_FIREBASE_API_KEY: "fixture-not-a-key",
    VITE_FIREBASE_APP_ID: "1:123456:web:00112233",
  };
  assert.equal(resolveFirebaseOptions({}), null);
  assert.equal(resolveFirebaseOptions({ ...env, VITE_FIREBASE_API_KEY: "" }), null);
  assert.equal(resolveFirebaseOptions({ ...env, VITE_FIREBASE_PROJECT_ID: "jengaforge" }), null);
  assert.equal(resolveFirebaseOptions({ ...env, VITE_FIREBASE_PROJECT_ID: "jengaforge-next" }), null);
  assert.equal(resolveFirebaseOptions({ ...env, VITE_FIREBASE_AUTH_DOMAIN: "jengaforge.firebaseapp.com" }), null);
  assert.equal(resolveFirebaseOptions(env)?.projectId, env.VITE_FIREBASE_PROJECT_ID);
});

test("the production release cannot accidentally use the preview Firebase project", () => {
  const env = {
    VITE_FIREBASE_RELEASE: "production",
    VITE_FIREBASE_PROJECT_ID: "jengaforge-v2-production",
    VITE_FIREBASE_AUTH_DOMAIN: "jengaforge-v2-production.firebaseapp.com",
    VITE_FIREBASE_API_KEY: "fixture-not-a-key",
    VITE_FIREBASE_APP_ID: "1:123456:web:00112233",
  };
  assert.equal(resolveFirebaseOptions(env)?.projectId, "jengaforge-v2-production");
  assert.equal(resolveFirebaseOptions({...env, VITE_FIREBASE_RELEASE: undefined}), null);
  assert.equal(resolveFirebaseOptions({...env, VITE_FIREBASE_PROJECT_ID: "jengaforge-v2-preview", VITE_FIREBASE_AUTH_DOMAIN: "jengaforge-v2-preview.firebaseapp.com"}), null);
});
