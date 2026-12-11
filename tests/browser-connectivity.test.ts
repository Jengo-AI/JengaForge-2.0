import assert from "node:assert/strict";
import test from "node:test";
import { readBrowserConnectivity, subscribeToBrowserConnectivity } from "../src/lib/browserConnectivity.ts";

test("unknown browser connectivity is not offline", () => {
  assert.equal(readBrowserConnectivity(undefined), "unknown");
  assert.equal(readBrowserConnectivity({ onLine: true }), "online");
  assert.equal(readBrowserConnectivity({ onLine: false }), "offline");
});

test("listens for both connectivity signals and unsubscribes", () => {
  const target = new EventTarget();
  let calls = 0;
  const unsubscribe = subscribeToBrowserConnectivity(target, () => { calls++; });
  target.dispatchEvent(new Event("offline"));
  target.dispatchEvent(new Event("online"));
  unsubscribe();
  target.dispatchEvent(new Event("offline"));
  target.dispatchEvent(new Event("online"));
  assert.equal(calls, 2);
  assert.doesNotThrow(() => subscribeToBrowserConnectivity(undefined, () => {})());
});
