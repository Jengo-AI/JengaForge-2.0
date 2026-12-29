import { aiFetch } from "../../lib/aiFetch";
import React, { useState } from "react";
import { ArrowRight, Loader2, Plus, Sparkles } from "lucide-react";
import { FunnelItem } from "../../types/jenga";
import { HostedAiNotice } from "../HostedAiNotice";

interface PostiFlowProps {
  items: FunnelItem[];
  onAdvanceStage: (id: string, nextStage: FunnelItem["stage"]) => void;
  onAddFunnelItem: (item: Omit<FunnelItem, "id">) => void;
}

interface RepurposedPack {
  xThread: string;
  linkedinPost: string;
  shortVideoScript: string;
  newsletterBlurb: string;
}

const STAGES: FunnelItem["stage"][] = [
  "Idea",
  "Drafting",
  "Channel Ready",
  "Shipped",
];

export function PostiFlow({
  items,
  onAdvanceStage,
  onAddFunnelItem,
}: PostiFlowProps) {
  const [coreNote, setCoreNote] = useState(
    "We shipped JengaContext inside JengaForge so Nairobi builders can compress messy system docs by 40% before calling Gemini."
  );
  const [ctaLink, setCtaLink] = useState("jengaforge.app/context");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repurposed, setRepurposed] = useState<RepurposedPack | null>(null);

  const handleAdvance = (item: FunnelItem) => {
    const idx = STAGES.indexOf(item.stage);
    const nextStage = STAGES[(idx + 1) % STAGES.length];
    onAdvanceStage(item.id, nextStage);
  };

  const generateDistribution = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiFetch("/api/ai/postiflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coreNote, ctaLink }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Repurposing failed.");
      setRepurposed(data.repurposed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to repurpose content."
      );
    } finally {
      setLoading(false);
    }
  };

  const pushToFunnel = () => {
    if (!coreNote.trim()) return;
    onAddFunnelItem({
      title: coreNote.trim().slice(0, 56) + (coreNote.length > 56 ? "..." : ""),
      stage: "Channel Ready",
      channels: ["X Thread", "LinkedIn", "Short Video", "Newsletter"],
      scheduledFor: "Next Slot",
      coreCopy: coreNote.trim(),
    });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DCDACF] pb-6">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
          12 · Content Distribution Funnel
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
          PostiFlow
        </h1>
        <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
          Turn a single build update into native multi-channel dispatches and
          move every asset cleanly from Idea to Shipped.
        </p>
      </div>

      <HostedAiNotice />

      {/* Repurpose Studio */}
      <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-4">
        <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
          Multi-Channel Repurposing Engine
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7">
            <label className="block text-xs font-mono text-[#6B6A63] mb-1">
              Core Build Note
            </label>
            <textarea
              rows={2}
              value={coreNote}
              onChange={(e) => setCoreNote(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>
          <div className="lg:col-span-3">
            <label className="block text-xs font-mono text-[#6B6A63] mb-1">
              Target Link / CTA
            </label>
            <input
              type="text"
              value={ctaLink}
              onChange={(e) => setCtaLink(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>
          <div className="lg:col-span-2 flex gap-2">
            <button
              onClick={generateDistribution}
              disabled={loading}
              className="flex-1 py-2.5 px-3 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#FFF6C9] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Repurpose</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[6px] text-sm">
            {error}
          </div>
        )}

        {repurposed && (
          <div className="space-y-3 pt-2 border-t border-[#DCDACF]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
                Generated Channel Pack
              </span>
              <button
                onClick={pushToFunnel}
                className="px-3 py-1.5 bg-[#0A0A0A] text-[#FFD100] rounded-[6px] text-xs font-mono uppercase inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Channel Ready</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-[#0A0A0A] rounded-[6px] bg-[#FFF6C9]/30 space-y-1.5">
                <div className="font-mono text-[11px] uppercase font-bold">
                  X / Twitter Thread
                </div>
                <p className="text-xs leading-relaxed whitespace-pre-wrap">
                  {repurposed.xThread}
                </p>
              </div>
              <div className="p-4 border border-[#0A0A0A] rounded-[6px] bg-[#FFF6C9]/30 space-y-1.5">
                <div className="font-mono text-[11px] uppercase font-bold">
                  LinkedIn Breakdown
                </div>
                <p className="text-xs leading-relaxed whitespace-pre-wrap">
                  {repurposed.linkedinPost}
                </p>
              </div>
              <div className="p-4 border border-[#0A0A0A] rounded-[6px] bg-[#FAF9F5] space-y-1.5">
                <div className="font-mono text-[11px] uppercase font-bold">
                  45s Short Video Script
                </div>
                <p className="text-xs leading-relaxed whitespace-pre-wrap">
                  {repurposed.shortVideoScript}
                </p>
              </div>
              <div className="p-4 border border-[#0A0A0A] rounded-[6px] bg-[#FAF9F5] space-y-1.5">
                <div className="font-mono text-[11px] uppercase font-bold">
                  Newsletter Dispatch
                </div>
                <p className="text-xs leading-relaxed whitespace-pre-wrap">
                  {repurposed.newsletterBlurb}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4-Stage Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAGES.map((stage) => {
          const stageItems = items.filter((i) => i.stage === stage);
          return (
            <div
              key={stage}
              className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] flex flex-col"
            >
              <div
                className={`px-4 py-3 border-b-2 border-[#0A0A0A] flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] font-bold ${
                  stage === "Shipped"
                    ? "bg-[#0A0A0A] text-[#FFD100]"
                    : stage === "Channel Ready"
                    ? "bg-[#FFD100] text-[#0A0A0A]"
                    : "bg-[#FAF9F5] text-[#0A0A0A]"
                }`}
              >
                <span>{stage}</span>
                <span className="tabular-nums">{stageItems.length}</span>
              </div>

              <div className="p-3 space-y-3 flex-1">
                {stageItems.length === 0 ? (
                  <div className="p-4 text-xs text-[#6B6A63] font-mono text-center">
                    No items in {stage}
                  </div>
                ) : (
                  stageItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 border border-[#DCDACF] rounded-[6px] bg-[#FAF9F5] space-y-2"
                    >
                      <div className="font-mono text-[10px] uppercase text-[#6B6A63]">
                        {item.scheduledFor} · {item.channels.join(" / ")}
                      </div>
                      <h3 className="font-display font-bold text-sm leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#6B6A63] line-clamp-2">
                        {item.coreCopy}
                      </p>
                      <button
                        onClick={() => handleAdvance(item)}
                        className="w-full py-1.5 text-[11px] font-mono uppercase border border-[#0A0A0A] rounded-[4px] hover:bg-[#FFF6C9] inline-flex items-center justify-center gap-1"
                      >
                        <span>
                          {stage === "Shipped" ? "Restart Cycle" : "Advance Stage"}
                        </span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
