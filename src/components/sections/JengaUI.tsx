import { aiFetch } from "../../lib/aiFetch";
import React, { useState } from "react";
import { Check, Copy, Download, Loader2 } from "lucide-react";
import { HostedAiNotice } from "../HostedAiNotice";

import {
  compileDesignTokens, DESIGN_TOKEN_FIELDS, DESIGN_TOKEN_PRESETS, downloadDesignTokens, TOKEN_FORMATS,
  type DesignTokenInputs, type TokenFormat,
} from "../../lib/jengaDesignTokens";

interface GeneratedUI {
  componentName: string;
  reactTsx: string;
  uxNotes: string[];
}

const STARTERS = [
  "Pricing comparison card for a Nairobi co-working desk pass in KES with M-Pesa checkout CTA",
  "Minimalist creator link-in-bio header with 3 featured digital downloads and tip button",
  "Clean developer changelog timeline showing Shipped, Live, and Building milestones",
];

function DesignTokenEditor() {
  const [tokens, setTokens] = useState<DesignTokenInputs>(DESIGN_TOKEN_PRESETS.Jengo);
  const [format, setFormat] = useState<TokenFormat>("css");
  const [status, setStatus] = useState("");
  const { errors, values, output } = compileDesignTokens(tokens, format);

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-5 space-y-4">
        <h2 className="font-display text-xl font-bold">Design tokens</h2>
        <div className="flex flex-wrap gap-2" aria-label="Token presets">
          {Object.entries(DESIGN_TOKEN_PRESETS).map(([name, preset]) => (
            <button key={name} type="button" onClick={() => { setTokens(preset); setStatus(""); }}
              className="px-3 py-1.5 text-sm border rounded-[6px] bg-[#FFF6C9]/60 hover:bg-[#FFF6C9]">
              {name}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {DESIGN_TOKEN_FIELDS.map(({ key, label, kind }) => (
            <div key={key} className="min-w-0">
              <label htmlFor={`jenga-token-${key}`} className="block font-semibold text-sm mb-1">{label}</label>
              <input
                id={`jenga-token-${key}`}
                value={tokens[key]}
                maxLength={kind === "color" ? 7 : 2}
                inputMode={kind === "size" ? "numeric" : "text"}
                spellCheck={false}
                aria-invalid={!!errors[key]}
                aria-describedby={errors[key] ? `jenga-token-error-${key}` : undefined}
                onChange={(event) => {
                  setStatus("");
                  setTokens({ ...tokens, [key]: event.target.value });
                }}
                className="w-full border-2 rounded-[6px] px-3 py-2 font-mono"
              />
              {errors[key] && <p id={`jenga-token-error-${key}`} className="text-xs mt-1 text-red-800">{errors[key]}</p>}
            </div>
          ))}
        </div>
        <p className="text-xs text-[#6B6A63]">Colors use #RRGGBB. Spacing and corner radius range from 0 to 64 px.</p>
      </div>
      <div className="min-w-0 space-y-4">
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-3">
          <h2 className="font-display text-xl font-bold">Sample component</h2>
          {values ? (
            <div style={{
              backgroundColor: values.background, color: values.foreground, padding: values.spacing,
              borderRadius: values.radius, border: "1px solid currentColor",
            }}>
              <p className="font-display text-lg font-bold">Creator workspace</p>
              <p className="text-sm mb-3">See your colors, spacing, and radius on a sample card.</p>
              <span className="inline-block px-3 py-2 text-sm font-semibold" style={{
                backgroundColor: values.accent, color: values.onAccent, borderRadius: values.radius,
              }}>Sample action</span>
            </div>
          ) : <p className="text-sm">Correct the highlighted tokens to see the preview.</p>}
          <p className="text-xs text-[#6B6A63]">This is a visual preview, not an accessibility audit.</p>
        </div>
        <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-3">
          <label className="block text-sm font-semibold">
            Export format
            <select value={format} onChange={(event) => { setFormat(event.target.value as TokenFormat); setStatus(""); }}
              className="block w-full mt-1 border-2 rounded-[6px] px-3 py-2">
              {Object.entries(TOKEN_FORMATS).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          {output && (
            <>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(output);
                    setStatus("Copied.");
                  } catch {
                    setStatus("Couldn't copy to the clipboard. Download the tokens instead.");
                  }
                }} className="inline-flex gap-2 items-center px-3 py-2 text-sm border-2 rounded-[6px]">
                  <Copy className="w-4 h-4" /> Copy tokens
                </button>
                <button type="button" onClick={() => { downloadDesignTokens(output, format); setStatus("Download started."); }}
                  className="inline-flex gap-2 items-center px-3 py-2 text-sm border-2 rounded-[6px] bg-[#FFD100] font-semibold">
                  <Download className="w-4 h-4" /> Download tokens
                </button>
              </div>
              <pre className="bg-[#0A0A0A] text-[#FAF9F5] px-3 py-2 rounded-[6px] text-xs overflow-auto max-h-64">{output}</pre>
            </>
          )}
          {status && <p role="status" className="text-sm">{status}</p>}
        </div>
      </div>
    </div>
  );
}

export function JengaUI() {
  const [workspace, setWorkspace] = useState<"tokens" | "ai">("tokens");
  const [prompt, setPrompt] = useState(STARTERS[0]);
  const [styleMode, setStyleMode] = useState("Jengo Brutalist (Black / Yellow / Paper)");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedUI | null>(null);
  const [copied, setCopied] = useState(false);

  const generateUI = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiFetch("/api/ai/jenga-ui", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, styleMode, viewport }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "UI synthesis failed.");
      setGenerated(data.ui);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate UI.");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.reactTsx);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DCDACF] pb-6">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
          06 · UI/UX Generation
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
          JengaUI
        </h1>
        <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
          Build and export a reusable design system locally, or draft React code when hosted AI is configured.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="JengaUI workspace">
        <button type="button" aria-pressed={workspace === "tokens"} onClick={() => setWorkspace("tokens")}
          className={`px-3 py-1.5 border-2 rounded-[6px] text-sm ${workspace === "tokens" ? "bg-[#FFD100]" : ""}`}>
          Design token editor
        </button>
        <button type="button" aria-pressed={workspace === "ai"} onClick={() => setWorkspace("ai")}
          className={`px-3 py-1.5 border-2 rounded-[6px] text-sm ${workspace === "ai" ? "bg-[#FFD100]" : ""}`}>
          AI React draft
        </button>
      </div>
      <div hidden={workspace !== "tokens"}><DesignTokenEditor /></div>
      {workspace === "ai" && <>
      <HostedAiNotice />
      <p className="text-sm text-[#6B6A63]">
        Requires hosted AI configuration. Generated code is shown for review and never executed here.
      </p>
      {/* Prompt Bar */}
      <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-4">
        <div className="flex flex-wrap gap-2">
          {STARTERS.map((s, idx) => (
            <button
              key={idx}
              onClick={() => setPrompt(s)}
              className="px-3 py-1.5 text-xs border border-[#0A0A0A] rounded-[6px] bg-[#FFF6C9]/40 hover:bg-[#FFF6C9] text-left"
            >
              Preset 0{idx + 1}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-5">
            <label htmlFor="jenga-ui-brief" className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Interface Brief
            </label>
            <input
              type="text"
              id="jenga-ui-brief"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="jenga-ui-style" className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Visual System
            </label>
            <select
              id="jenga-ui-style"
              value={styleMode}
              onChange={(e) => setStyleMode(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option>Jengo Brutalist (Black / Yellow / Paper)</option>
              <option>Swiss Editorial Paper Minimalist</option>
              <option>High-Contrast Dark Engineering Console</option>
            </select>
          </div>

          <label className="block lg:col-span-2 text-sm">
            Target viewport
            <select value={viewport} onChange={(event) => setViewport(event.target.value === "mobile" ? "mobile" : "desktop")}
              className="block w-full px-3 py-2.5 text-sm border-2 rounded-[6px]">
              <option value="desktop">Desktop</option>
              <option value="mobile">Mobile</option>
            </select>
          </label>
          <div className="lg:col-span-2">
            <button
              onClick={generateUI}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60 whitespace-nowrap"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Generate UI</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm">
          {error}
        </div>
      )}

      {/* Output Stage */}
      <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DCDACF] flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F5]">
          <h2 className="text-sm font-semibold">React TSX draft</h2>
          <div className="flex items-center gap-2">
            {generated && (
              <button
                onClick={copyCode}
                className="ml-2 px-3 py-1.5 text-xs font-mono uppercase border-2 border-[#0A0A0A] rounded-[6px] inline-flex items-center gap-1.5 hover:bg-[#FFF6C9]"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied TSX</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy TSX</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {!generated ? (
          <div className="p-8 text-center text-sm text-[#6B6A63]">Enter an interface brief to draft React TSX.</div>
        ) : (
          <pre className="p-6 bg-[#0A0A0A] text-[#FAF9F5] font-mono text-xs leading-relaxed overflow-x-auto max-h-[480px]">
            {generated.reactTsx}
          </pre>
        )}

        {generated && generated.uxNotes.length > 0 && (
          <div className="px-6 py-4 border-t border-[#DCDACF] bg-[#FFF6C9]/40">
            <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              UX Architecture Notes · {generated.componentName}
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#0A0A0A]">
              {generated.uxNotes.map((n, i) => (
                <li key={i}>· {n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      </>}
    </div>
  );
}
