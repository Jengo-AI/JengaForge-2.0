import { downloadGrowthJson, metricSnapshot } from "../../lib/suiteGrowthTools";
import { aiFetch } from "../../lib/aiFetch";
import React, { useMemo, useState } from "react";
import { BarChart3, Loader2, Plus } from "lucide-react";
import { ChannelMetric } from "../../types/jenga";
import { HostedAiNotice } from "../HostedAiNotice";
import { buildManualChannel, channelComparison, metricSource } from "../../lib/dataMamboComparison";

interface DataMamboProps {
  channels: ChannelMetric[];
  onAddChannel: (channel: Omit<ChannelMetric, "id">) => void;
}

interface Diagnosis {
  summary: string;
  topLever: string;
  findings: string[];
  experiments: string[];
}

export function DataMambo({ channels, onAddChannel }: DataMamboProps) {
  const [focusGoal, setFocusGoal] = useState(
    "Increase link clicks to PromptSoko & KahawaPay from short-form channels."
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);

  const [newPlatform, setNewPlatform] =
    useState<ChannelMetric["platform"]>("Instagram");
  const [metrics, setMetrics] = useState({
    followers: "", impressions: "", engagement: "", clicks: "", conversions: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const totals = useMemo(() => channelComparison(channels), [channels]);
  const maxImpressions = totals.rows.reduce((max, row) => Math.max(max, row.impressions), 1);

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    const channel = buildManualChannel(newPlatform, metrics);
    if (!channel) {
      setFormError("Enter nonnegative whole counts and an engagement rate from 0 to 100.");
      return;
    }
    setFormError(null);
    setDiagnosis(null);
    onAddChannel(channel);
  };

  const runDiagnosis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiFetch("/api/ai/datamambo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channels: totals.rows, focusGoal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      setDiagnosis(data.diagnosis);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to run DataMambo."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DCDACF] pb-6">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
          10 · Social Metrics Analysis
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
          DataMambo
        </h1>
        <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
          Compare snapshots entered in this workspace. Data is not synced from social platforms.
          Compare rows from the same reporting period; this view does not measure trends.
        </p>
      </div>

      <HostedAiNotice />

      <p className="text-sm text-[#6B6A63]">
        {totals.sample
          ? "Showing demo samples, not actual performance. Add a workspace entry to exclude the samples."
          : totals.rows.length
            ? "Showing workspace entries only. Older entries may include example defaults; check them against your source before reporting."
            : "No channel metrics yet. Enter counts for a reporting period to compare channels."}
      </p>
      <button type="button" disabled={totals.rows.length === 0} className="text-sm underline disabled:opacity-50"
        onClick={() => downloadGrowthJson("datamambo-snapshot.json", metricSnapshot(channels))}>
        Download current comparison (JSON)
      </button>
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase text-[#6B6A63]">
            Total Impressions
          </div>
          <div className="font-display text-2xl font-bold mt-1">
            {totals.impressions.toLocaleString()}
          </div>
        </div>
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase text-[#6B6A63]">
            Avg Engagement
          </div>
          <div className="font-display text-2xl font-bold mt-1">
            {totals.avgEng === null ? "N/A" : `${totals.avgEng.toFixed(1)}%`}
          </div>
        </div>
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase text-[#6B6A63]">
            Link Clicks (CTR)
          </div>
          <div className="font-display text-2xl font-bold mt-1">
            {totals.clicks.toLocaleString()} ({totals.ctr === null ? "N/A" : `${totals.ctr.toFixed(2)}%`})
          </div>
        </div>
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#0A0A0A] text-[#FAF9F5]">
          <div className="font-mono text-[11px] uppercase text-[#FFD100]">
            Total Conversions
          </div>
          <div className="font-display text-2xl font-bold mt-1">
            {totals.conversions.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Chart + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-5">
          <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
            Channel Reach &amp; Efficiency
          </div>

          <div className="space-y-3">
            {totals.rows.map((ch) => {
              const widthPct = Math.round(
                (ch.impressions / maxImpressions) * 100
              );
              return (
                <div key={ch.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="font-semibold text-[#0A0A0A]">
                      {ch.platform} · {metricSource(ch)}
                    </span>
                    <span className="text-[#6B6A63]">
                      {ch.impressions.toLocaleString()} impr ·{" "}
                      {ch.engagementRate}% eng
                    </span>
                  </div>
                  <div className="h-4 w-full border border-[#0A0A0A] rounded-[4px] bg-[#FAF9F5] overflow-hidden">
                    <div
                      className="h-full bg-[#FFD100] border-r border-[#0A0A0A]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b-2 border-[#0A0A0A] font-mono text-[11px] uppercase text-[#6B6A63]">
                  <th className="py-2 pr-3">Channel</th>
                  <th className="py-2 px-3 text-right">Followers</th>
                  <th className="py-2 px-3 text-right">Clicks</th>
                  <th className="py-2 px-3 text-right">Conv.</th>
                  <th className="py-2 pl-3 text-right">CVR</th>
                </tr>
              </thead>
              <tbody>
                {totals.rows.map((ch) => {
                  const cvr =
                    ch.clicks > 0 ? (ch.conversions / ch.clicks) * 100 : null;
                  return (
                    <tr
                      key={ch.id}
                      className="border-b border-[#DCDACF] hover:bg-[#FFF6C9]/40"
                    >
                      <td className="py-2.5 pr-3 font-medium">
                        {ch.platform}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs">
                        {ch.followers.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs">
                        {ch.clicks.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs">
                        {ch.conversions}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-xs font-semibold">
                        {cvr === null ? "N/A" : `${cvr.toFixed(1)}%`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Quick Add Row */}
          <form
            onSubmit={handleAddChannel}
            className="pt-3 border-t border-[#DCDACF] grid grid-cols-2 sm:grid-cols-4 gap-2"
          >
            <select
              aria-label="Platform"
              value={newPlatform}
              onChange={(e) =>
                setNewPlatform(e.target.value as ChannelMetric["platform"])
              }
              className="px-2.5 py-1.5 text-xs bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option value="Instagram">Instagram</option>
              <option value="X / Twitter">X / Twitter</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="TikTok">TikTok</option>
              <option value="YouTube">YouTube</option>
            </select>
            {(Object.entries({
              followers: "Followers",
              impressions: "Impressions",
              engagement: "Engagement %",
              clicks: "Link clicks",
              conversions: "Conversions",
            }) as Array<[keyof typeof metrics, string]>).map(([key, label]) => (
              <label key={key} className="text-xs">
                {label}
                <input
                  type="number"
                  min={0}
                  max={key === "engagement" ? 100 : undefined}
                  step={key === "engagement" ? "any" : "1"}
                  required
                  value={metrics[key]}
                  onChange={(e) => setMetrics({ ...metrics, [key]: e.target.value })}
                  className="block w-full px-2.5 py-1.5 text-xs bg-transparent border-2 border-[#0A0A0A] rounded-[6px] tabular-nums"
                />
              </label>
            ))}
            {formError && <p role="alert" className="col-span-full text-sm">{formError}</p>}
            <button
              type="submit"
              className="col-span-2 sm:col-span-1 px-3 py-1.5 bg-[#0A0A0A] text-[#FFD100] rounded-[6px] text-xs font-mono uppercase inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* AI Analyst */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-3">
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
              Growth Objective
            </label>
            <input
              type="text"
              value={focusGoal}
              onChange={(e) => setFocusGoal(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <button
              onClick={runDiagnosis}
              disabled={loading || totals.rows.length === 0}
              className="w-full py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <BarChart3 className="w-4 h-4" />
              )}
              <span>Run DataMambo Diagnosis</span>
            </button>
          </div>

          {error && (
            <div className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm">
              {error}
            </div>
          )}

          {diagnosis && (
            <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FFF6C9]/45 space-y-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63]">
                  Highest-Leverage Opportunity
                </div>
                <div className="font-display text-lg font-bold mt-1">
                  {diagnosis.topLever}
                </div>
                <p className="text-sm text-[#0A0A0A]/85 mt-1.5">
                  {diagnosis.summary}
                </p>
              </div>

              <div>
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
                  Channel Findings
                </div>
                <ul className="space-y-1 text-sm">
                  {diagnosis.findings.map((f, i) => (
                    <li key={i}>· {f}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-[#DCDACF]">
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
                  7-Day Experiments
                </div>
                <ul className="space-y-1 text-sm font-medium">
                  {diagnosis.experiments.map((ex, i) => (
                    <li key={i}>0{i + 1}. {ex}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
