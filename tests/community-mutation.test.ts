import assert from "node:assert/strict";
import test from "node:test";
import { createCommunityMutationGate, isPublicDemoUrl } from "../src/lib/communityMutation.ts";

test("a pending write blocks duplicate submissions and requires explicit confirmation", async () => {
  const run = createCommunityMutationGate();
  let finish!: (value: boolean) => void;
  const pending = run(() => new Promise<boolean>((resolve) => { finish = resolve; }));
  assert.equal(await run(async () => true), "busy");
  finish(false);
  assert.equal(await pending, "not-saved");
  assert.equal(await run(async () => true), "saved");
});

test("a rejected save can be retried without leaking backend errors", async () => {
  const run = createCommunityMutationGate();
  assert.equal(await run(async () => { throw new Error("private details"); }), "failed");
  assert.equal(await run(async () => true), "saved");
});

test("demo URLs require a real secure URL and reject embedded credentials", () => {
  assert.equal(isPublicDemoUrl("https://example.org/demo"), true);
  for (const bad of ["", "jengaforge.ke/live", "javascript:alert(1)", "https://a:b@example.org"]) {
    assert.equal(isPublicDemoUrl(bad), false);
  }
});
