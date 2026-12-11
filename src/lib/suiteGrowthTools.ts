import type { ChannelMetric, PromptListing } from "../types/jenga.ts";
import { channelComparison, metricSource } from "./dataMamboComparison.ts";

export const GROWTH_EXPORT_LIMIT = 100;

export function metricSnapshot(channels: ChannelMetric[]) {
  const comparison = channelComparison(channels);
  return {
    kind: "point-in-time-comparison",
    notice: comparison.sample ? "Demo data, not actual performance." : "Workspace inputs; verify reporting periods and older entries before reuse.",
    omitted: Math.max(0, comparison.rows.length - GROWTH_EXPORT_LIMIT),
    rows: comparison.rows.slice(0, GROWTH_EXPORT_LIMIT).map(({ id, ...row }) => ({
      ...row, source: metricSource({ id, ...row }),
    })),
  };
}

export function promptShortlist(listings: PromptListing[]) {
  return {
    kind: "demo-catalog-shortlist",
    omitted: Math.max(0, listings.length - GROWTH_EXPORT_LIMIT),
    rows: listings.slice(0, GROWTH_EXPORT_LIMIT).map(({ title, author, category, summary, priceKes, owned }) => ({
      title, author, category, summary, demoPriceKes: priceKes, unlockedInDemo: owned,
    })),
  };
}

const PAYMENT_SCENARIOS = {
  pending: { title: "Pending confirmation", guidance: "Wait for confirmed evidence. Do not credit the creator or fulfill an order." },
  declined: { title: "Declined or cancelled", guidance: "Show a failure state. Do not credit the creator or fulfill an order." },
  mismatch: { title: "Amount or reference mismatch", guidance: "Route to manual review. Do not credit the creator or fulfill an order." },
} as const;

export type PaymentScenario = keyof typeof PAYMENT_SCENARIOS;
export function rehearsePayment(scenario: PaymentScenario) {
  return { ...PAYMENT_SCENARIOS[scenario], synthetic: true, fundsMoved: false, recorded: false };
}

export function buildManualPlan(role: string, objective: string, constraints: string) {
  const goal = objective.trim().slice(0, 1200);
  if (!goal) return null;
  return {
    planSummary: `Manual planning checklist for ${role}: ${goal}`,
    steps: [
      { title: "Define the scope", toolRecommended: "JengaContext", duration: "10–15 min", deliverable: constraints.trim().slice(0, 1800) || "A brief with constraints, inputs and a named owner." },
      { title: "Draft one deliverable", toolRecommended: "Workspace of your choice", duration: "30–60 min", deliverable: "A reviewable draft stored privately." },
      { title: "Review and decide", toolRecommended: "Manual review", duration: "15–30 min", deliverable: "Check accuracy and permissions. Any external action requires a separate human decision." },
    ],
  };
}

export function downloadGrowthJson(filename: string, payload: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
