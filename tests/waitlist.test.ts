import test from "node:test";
import assert from "node:assert/strict";
import { parseWaitlistInput, waitlistDocId } from "../src/lib/waitlist.ts";
import { hasCompletedOnboarding, markOnboardingComplete, ONBOARDING_STORAGE_KEY } from "../src/lib/onboarding.ts";
import { hostedAiAvailable, HOSTED_AI_OFF } from "../src/lib/hostedAi.ts";
import { readFileSync } from "node:fs";

test("waitlist requires consent and a valid email", () => {
  assert.equal(parseWaitlistInput({ email: "bad", consent: true, source: "overview" }).ok, false);
  assert.equal(parseWaitlistInput({ email: "builder@example.com", consent: false, source: "overview" }).ok, false);
  const parsed = parseWaitlistInput({
    email: " Builder@Example.COM ",
    name: "Amina",
    consent: true,
    source: "onboarding",
  });
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.email, "builder@example.com");
    assert.equal(waitlistDocId(parsed.value.email), "builder_at_example_dot_com");
  }
});

test("onboarding completion is stored without throwing when storage is blocked", () => {
  const memory = new Map<string, string>();
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => { memory.set(key, value); },
  };
  assert.equal(hasCompletedOnboarding(storage), false);
  markOnboardingComplete(storage);
  assert.equal(memory.get(ONBOARDING_STORAGE_KEY), "done");
  assert.equal(hasCompletedOnboarding(storage), true);
  assert.equal(hasCompletedOnboarding({ getItem: () => { throw new Error("blocked"); } }), false);
});

test("hosted AI stays off unless health JSON reports it configured", async () => {
  assert.equal(await hostedAiAvailable(async () => new Response("nope", { status: 404 })), false);
  assert.equal(await hostedAiAvailable(async () => Response.json({ aiConfigured: false })), false);
  assert.equal(await hostedAiAvailable(async () => Response.json({ aiConfigured: true })), true);
  assert.match(HOSTED_AI_OFF, /Hosted AI is off/);
});

test("payment workspaces keep unmistakable demo labels", () => {
  const kahawa = readFileSync(new URL("../src/components/sections/KahawaPay.tsx", import.meta.url), "utf8");
  const soko = readFileSync(new URL("../src/components/sections/PromptSoko.tsx", import.meta.url), "utf8");
  assert.match(kahawa, /DemoPaymentNotice/);
  assert.match(kahawa, /not a payment/);
  assert.match(soko, /Simulate demo unlock/);
  assert.match(soko, /DemoPaymentNotice/);
});
