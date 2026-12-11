import type { ChannelMetric } from "../types/jenga.ts";

const DEMO_IDS = new Set(["cm-1", "cm-2", "cm-3", "cm-4"]);

export function metricSource({ id }: ChannelMetric) {
  return DEMO_IDS.has(id) ? "Demo sample" : "Workspace entry";
}

export function channelComparison(channels: ChannelMetric[]) {
  const workspaceRows = channels.filter((row) => metricSource(row) === "Workspace entry");
  const rows = workspaceRows.length ? workspaceRows : channels;
  const impressions = rows.reduce((sum, row) => sum + row.impressions, 0);
  const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
  const conversions = rows.reduce((sum, row) => sum + row.conversions, 0);
  return {
    rows, impressions, clicks, conversions,
    sample: rows.length > 0 && !workspaceRows.length,
    avgEng: rows.length ? rows.reduce((sum, row) => sum + row.engagementRate, 0) / rows.length : null,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : null,
  };
}

export function buildManualChannel(
  platform: ChannelMetric["platform"],
  fields: Record<"followers" | "impressions" | "engagement" | "clicks" | "conversions", string>,
): Omit<ChannelMetric, "id"> | null {
  const count = (raw: string) => {
    if (!/^\d+$/.test(raw.trim())) return null;
    const value = Number(raw);
    return Number.isSafeInteger(value) ? value : null;
  };
  const followers = count(fields.followers);
  const impressions = count(fields.impressions);
  const clicks = count(fields.clicks);
  const conversions = count(fields.conversions);
  const engagementRate = Number(fields.engagement);
  if (followers === null || impressions === null || clicks === null || conversions === null ||
      !fields.engagement.trim() || !Number.isFinite(engagementRate) || engagementRate < 0 || engagementRate > 100) {
    return null;
  }
  return { platform, followers, impressions, engagementRate, clicks, conversions };
}
