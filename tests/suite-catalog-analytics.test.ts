import assert from "node:assert/strict";
import test from "node:test";
import { buildManualChannel, channelComparison, metricSource } from "../src/lib/dataMamboComparison.ts";
import { filterPromptCatalog, selectVisiblePrompt } from "../src/lib/promptSokoCatalog.ts";

test("sample rows are kept out of a manual comparison, without inventing rates", () => {
  const row = buildManualChannel("YouTube", { followers: "10", impressions: "0", engagement: "0", clicks: "0", conversions: "0" });
  assert.ok(row);
  assert.deepEqual(row, { platform: "YouTube", followers: 10, impressions: 0, engagementRate: 0, clicks: 0, conversions: 0 });
  const sample = { ...row, id: "cm-1", clicks: 2, impressions: 20 };
  const manual = { ...row, id: "cm-1730000000000" };
  assert.equal(metricSource(sample), "Demo sample");
  assert.equal(metricSource(manual), "Workspace entry");
  assert.equal(channelComparison([sample, manual]).rows.length, 1);
  assert.equal(channelComparison([sample, manual]).ctr, null);
  assert.equal(channelComparison([sample]).ctr, 10);
  assert.equal(buildManualChannel("YouTube", { followers: "", impressions: "0", engagement: "0", clicks: "0", conversions: "0" }), null);
});

test("facets combine, search uses public metadata only, and the inspector stays in results", () => {
  const base = { category: "Coding", summary: "Reusable validator", author: "Studio", promptTemplate: "privatepayload", priceUsd: 1, sales: 0 } as const;
  const listings = [
    { ...base, id: "a", title: "API contracts", owned: false, priceKes: 600 },
    { ...base, id: "b", title: "Testing toolkit", owned: true, priceKes: 200 },
  ];
  const facets = { category: "All", query: "STUDIO validator", availability: "all", sort: "price-low" } as const;
  assert.deepEqual(filterPromptCatalog(listings, facets).map(({ id }) => id), ["b", "a"]);
  assert.deepEqual(filterPromptCatalog(listings, { ...facets, query: "privatepayload" }), []);
  const owned = filterPromptCatalog(listings, { ...facets, availability: "unlocked" });
  assert.equal(selectVisiblePrompt(owned, "a")?.id, "b");
  assert.equal(selectVisiblePrompt([], "a"), null);
  assert.deepEqual(listings.map(({ id }) => id), ["a", "b"]);
});
