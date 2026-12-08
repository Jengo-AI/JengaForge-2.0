import assert from "node:assert/strict";
import test from "node:test";
import { authorizeAi, createDailyQuota } from "../server/ai-access.ts";

test("AI is off by default and never calls the verifier when disabled", async () => {
  const result = await authorizeAi("Bearer token", false, async () => {
    assert.fail("no verification when disabled");
  });
  assert.equal(result.status, 503);
});

test("AI requires a verified signed-in identity", async () => {
  assert.equal((await authorizeAi(undefined, true, async () => ({ uid: "owner", email_verified: true }))).status, 401);
  assert.equal((await authorizeAi("Bearer token", true, async () => { throw new Error("do not expose"); })).status, 401);
  assert.equal((await authorizeAi("Bearer token", true, async () => ({ uid: "owner", email_verified: false }))).status, 403);
  assert.deepEqual(await authorizeAi("Bearer token", true, async () => ({ uid: "owner", email_verified: true })), { status: 200, uid: "owner" });
});

test("daily budget caps each account and all accounts; resets at the UTC boundary", () => {
  const quota = createDailyQuota(2, 3);
  const now = Date.UTC(2026, 11, 7, 23, 59);
  assert.equal(quota("a", now), 0);
  assert.equal(quota("a", now), 0);
  assert.equal(quota("a", now), 60);
  assert.equal(quota("b", now), 0);
  assert.equal(quota("c", now), 60);
  assert.equal(quota("a", now + 60000), 0);
});
