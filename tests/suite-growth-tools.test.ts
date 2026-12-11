import assert from "node:assert/strict";
import test from "node:test";
import { buildManualPlan, metricSnapshot, promptShortlist, rehearsePayment } from "../src/lib/suiteGrowthTools.ts";

test("DataMambo export labels known samples and bounds the workspace scope", () => {
  const channel = { platform: "TikTok", followers: 1, impressions: 0, engagementRate: 0, clicks: 0, conversions: 0 } as const;
  assert.equal(metricSnapshot([{ ...channel, id: "cm-1" }]).rows[0]?.source, "Demo sample");
  const report = metricSnapshot([{ ...channel, id: "cm-1" }, ...Array.from({ length: 110 }, (_, i) => ({ ...channel, id: `metric-${i}` }))]);
  assert.equal(report.rows.length, 100);
  assert.equal(report.omitted, 10);
  assert.ok(report.rows.every(row => row.source === "Workspace entry" && !("id" in row)));
});

test("PromptSoko shortlist omits templates and IDs", () => {
  const result = promptShortlist([{ id: "secretID", title: "A", category: "Coding", author: "B", summary: "C", promptTemplate: "hidden payload", priceKes: 10, priceUsd: 1, owned: true, sales: 1 }]);
  assert.equal(result.rows.length, 1);
  assert.doesNotMatch(JSON.stringify(result), /secretID|hidden payload/);
});

test("sandbox scenarios are non-settling and the offline checklist stays inert", () => {
  for (const scenario of ["pending", "declined", "mismatch"] as const) {
    assert.deepEqual(Object.values(rehearsePayment(scenario)).slice(-3), [true, false, false]);
  }
  assert.equal(buildManualPlan("Lead", " ", ""), null);
  const plan = buildManualPlan("Lead", "Review a draft", "");
  assert.equal(plan?.steps.length, 3);
  assert.match(plan?.steps[2].deliverable ?? "", /separate human decision/);
});
