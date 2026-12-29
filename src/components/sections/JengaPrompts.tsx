import { appendPromptRevision, type PromptDraft, type PromptRevision } from "../../lib/creativePhaseTwo";
import { buildLocalPrompt, MEDIA_PRESETS } from "../../lib/creativeWorkbench";
import { aiFetch } from "../../lib/aiFetch";
import React, { useState } from "react";
import { Loader2, Play, Sparkles, SplitSquareHorizontal } from "lucide-react";
import { HostedAiNotice } from "../HostedAiNotice";

export function JengaPrompts() {
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a direct, pragmatic Kenyan software architect. Avoid fluff."
  );
  const [userPrompt, setUserPrompt] = useState(
    "Design a 3-tier pricing matrix for {{product}} aimed at {{audience}}. Include KES and USD amounts."
  );
  const [variantBPrompt, setVariantBPrompt] = useState(
    "Draft a concise one-page launch brief for {{product}} targeting {{audience}} with 3 measurable launch KPIs."
  );
  const [constraints, setConstraints] = useState(
    "- Keep output under 220 words.\n- Use clean tabular bullet points.\n- No exclamation points."
  );
  const [vars, setVars] = useState<Record<string, string>>({
    product: "KahawaPay",
    audience: "Nairobi technical creators",
  });

  const [media, setMedia] = useState<typeof MEDIA_PRESETS[number]["id"]>("text");
  const [copyState, setCopyState] = useState("");
  const localPrompt = buildLocalPrompt(media, { system: systemPrompt, task: userPrompt, constraints, variables: vars });
  const copyLocalPrompt = async () => {
    try {
      await navigator.clipboard.writeText(localPrompt);
      setCopyState("Copied.");
    } catch {
      setCopyState("Copy unavailable. Select and copy the preview.");
    }
  };

  const [mode, setMode] = useState<"single" | "compare">("single");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputA, setOutputA] = useState<string | null>(null);
  const [outputB, setOutputB] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<string[]>([]);

  const [revisions, setRevisions] = useState<PromptRevision[]>([]);
  const [revisionStatus, setRevisionStatus] = useState("");
  const saveRevision = () => {
    const draft: PromptDraft = { system: systemPrompt, task: userPrompt, variantB: variantBPrompt, constraints, variables: vars, media };
    setRevisions((history) => appendPromptRevision(history, draft));
    setRevisionStatus("Revision saved for this visit.");
  };
  const restoreRevision = (revision: PromptRevision) => {
    const draft = revision.draft;
    setSystemPrompt(draft.system);
    setUserPrompt(draft.task);
    setVariantBPrompt(draft.variantB);
    setConstraints(draft.constraints);
    setVars({ ...draft.variables });
    setMedia(draft.media);
    setDiagnostics([]);
    setOutputA(null);
    setOutputB(null);
    setError(null);
    setCopyState("");
    setRevisions((history) => appendPromptRevision(history, draft, revision.number));
    setRevisionStatus(`Restored revision ${revision.number} as a new revision.`);
  };

  const interpolate = (text: string) => {
    return text.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
  };

  const runPrompt = async (action: "run" | "compare" | "optimize") => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiFetch("/api/ai/prompt-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: action,
          systemPrompt,
          userPrompt: action === "optimize" ? userPrompt : interpolate(userPrompt),
          variantBPrompt: interpolate(variantBPrompt),
          constraints,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prompt run failed.");

      if (action === "optimize") {
        setSystemPrompt(data.result.optimizedSystem);
        setUserPrompt(data.result.optimizedPrompt);
        setConstraints(data.result.optimizedConstraints);
        setDiagnostics(data.result.diagnostics || []);
      } else if (action === "compare") {
        setOutputA(data.outputA);
        setOutputB(data.outputB);
      } else {
        setOutputA(data.output);
        setOutputB(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run prompt.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            03 · Prompt Engineering
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            JengaPrompts
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Build layered system instructions, bind live variables, and compare Variant A against Variant B when hosted AI is available.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setMode("single")}
            className={`px-3.5 py-2 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 ${
              mode === "single"
                ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                : "bg-transparent text-[#0A0A0A] border-[#DCDACF]"
            }`}
          >
            Single Run
          </button>
          <button
            onClick={() => setMode("compare")}
            className={`px-3.5 py-2 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 inline-flex items-center gap-1.5 ${
              mode === "compare"
                ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                : "bg-transparent text-[#0A0A0A] border-[#DCDACF]"
            }`}
          >
            <SplitSquareHorizontal className="w-3.5 h-3.5" />
            <span>A/B Compare</span>
          </button>
        </div>
      </div>

      <HostedAiNotice />

      {/* Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-12 space-y-3 border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5]" aria-labelledby="local-prompt-title">
          <h2 id="local-prompt-title" className="font-display text-lg font-bold">Local prompt builder</h2>
          <p className="text-sm text-[#6B6A63]">Format the draft below with a media-specific checklist. Nothing is sent to a model.</p>
          <div className="flex flex-wrap gap-3 items-center">
            <label htmlFor="prompt-media" className="text-sm font-semibold">Media preset</label>
            <select id="prompt-media" value={media} onChange={(e) => { setMedia(e.target.value as typeof media); setCopyState(""); }} className="border-2 border-[#0A0A0A] rounded-[6px] px-2 py-1 text-sm">
              {MEDIA_PRESETS.map((preset) => <option key={preset.id} value={preset.id}>{preset.label}</option>)}
            </select>
            <button type="button" onClick={copyLocalPrompt} className="border-2 border-[#0A0A0A] rounded-[6px] px-3 py-1 text-sm font-semibold">Copy formatted prompt</button>
            <span role="status" className="text-xs">{copyState}</span>
          </div>
          <textarea aria-label="Formatted local prompt" readOnly value={localPrompt} rows={5} className="w-full border border-[#DCDACF] rounded-[6px] p-2 text-sm font-mono" />
        </section>
        <section className="lg:col-span-12 border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-5 space-y-3" aria-labelledby="prompt-history-title">
          <h2 id="prompt-history-title" className="font-display text-lg font-bold">Private prompt revisions</h2>
          <p className="text-sm text-[#6B6A63]">Save up to 20 snapshots in memory. They disappear when you leave this workspace or reload, and are never uploaded by revision history. Restoring replaces the current draft and adds a new snapshot.</p>
          <button type="button" onClick={saveRevision} className="border-2 border-[#0A0A0A] rounded-[6px] px-3 py-1 text-sm font-semibold">Save revision</button>
          <span role="status" className="ml-3 text-xs">{revisionStatus}</span>
          {revisions.length > 0 && <ol className="space-y-1">
            {revisions.map((revision) => (
              <li key={revision.number} className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">Revision {revision.number}</span>
                {revision.restoredFrom !== undefined && <span>· from {revision.restoredFrom}</span>}
                <span className="min-w-0 break-words">{revision.draft.task.slice(0, 90) || "Empty task"}</span>
                <button type="button" disabled={loading} onClick={() => restoreRevision(revision)} aria-label={`Restore revision ${revision.number}`} className="underline disabled:opacity-50">Restore</button>
              </li>
            ))}
          </ol>}
        </section>
        {/* Left Constructor */}
        <div className="lg:col-span-6 space-y-4 border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5]">
          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              System Role
            </label>
            <textarea
              rows={2}
              value={systemPrompt}
              onChange={(e) => { setSystemPrompt(e.target.value); setCopyState(""); }}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              {mode === "compare" ? "Variant A Task Prompt" : "Task Prompt"}
            </label>
            <textarea
              rows={4}
              value={userPrompt}
              onChange={(e) => { setUserPrompt(e.target.value); setCopyState(""); }}
              className="w-full px-3 py-2 text-sm font-mono bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          {mode === "compare" && (
            <div>
              <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
                Variant B Task Prompt
              </label>
              <textarea
                rows={4}
                value={variantBPrompt}
                onChange={(e) => setVariantBPrompt(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FFF6C9]/40 border-2 border-[#0A0A0A] rounded-[6px]"
              />
            </div>
          )}

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Hard Constraints
            </label>
            <textarea
              rows={3}
              value={constraints}
              onChange={(e) => { setConstraints(e.target.value); setCopyState(""); }}
              className="w-full px-3 py-2 text-sm font-mono bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          {/* Variables */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {Object.entries(vars).map(([key, val]) => (
              <div key={key}>
                <label className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63] mb-1">
                  {"{{"}
                  {key}
                  {"}}"}
                </label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => { setVars((prev) => ({ ...prev, [key]: e.target.value })); setCopyState(""); }}
                  className="w-full px-3 py-1.5 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => runPrompt(mode === "compare" ? "compare" : "run")}
              disabled={loading}
              className="px-5 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span>{mode === "compare" ? "Run A/B Benchmark" : "Execute Prompt"}</span>
            </button>

            <button
              onClick={() => runPrompt("optimize")}
              disabled={loading}
              className="px-4 py-2.5 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>Harden &amp; Optimize</span>
            </button>
          </div>
        </div>

        {/* Right Output */}
        <div className="lg:col-span-6 space-y-4">
          {error && (
            <div className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm text-[#0A0A0A]">
              {error}
            </div>
          )}

          {diagnostics.length > 0 && (
            <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FFF6C9] p-4 space-y-2">
              <div className="font-mono text-xs uppercase tracking-[0.08em] font-semibold">
                Optimizer Hardening Notes
              </div>
              <ul className="space-y-1 text-sm">
                {diagnostics.map((d, i) => (
                  <li key={i}>· {d}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#0A0A0A] text-[#FAF9F5] p-5 min-h-[360px] space-y-4">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.1em] text-[#FFD100]">
              <span>{outputB ? "Variant A Output" : "Model Output"}</span>
              <span className="text-[#DCDACF]">Server-configured Gemini</span>
            </div>
            {outputA ? (
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {outputA}
              </div>
            ) : (
              <div className="text-sm text-[#DCDACF]/70">
                Execute your structured prompt to inspect live output here.
              </div>
            )}
          </div>

          {outputB && (
            <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] text-[#0A0A0A] p-5 space-y-3">
              <div className="font-mono text-xs uppercase tracking-[0.1em] text-[#6B6A63]">
                Variant B Output
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {outputB}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
