import { aiFetch } from "../../lib/aiFetch";
import React, { useState } from "react";
import { Check, Code2, Copy, Eye, Loader2, Monitor, Smartphone } from "lucide-react";

interface GeneratedUI {
  componentName: string;
  previewHtml: string;
  reactTsx: string;
  uxNotes: string[];
}

const STARTERS = [
  "Pricing comparison card for a Nairobi co-working desk pass in KES with M-Pesa checkout CTA",
  "Minimalist creator link-in-bio header with 3 featured digital downloads and tip button",
  "Clean developer changelog timeline showing Shipped, Live, and Building milestones",
];

export function JengaUI() {
  const [prompt, setPrompt] = useState(STARTERS[0]);
  const [styleMode, setStyleMode] = useState("Jengo Brutalist (Black / Yellow / Paper)");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [tab, setTab] = useState<"preview" | "code">("preview");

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

  const buildSrcDoc = (html: string) => {
    const sanitized = html.replace(/<script[\s\S]*?<\/script>/gi, "");
    return `<!doctype html>
<html>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<script src="https://cdn.tailwindcss.com"></script>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
<style>body{font-family:'Inter',sans-serif;background:#FAF9F5;color:#0A0A0A;padding:24px;}h1,h2,h3{font-family:'Space Grotesk',sans-serif;}</style>
</head>
<body>${sanitized}</body>
</html>`;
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
          Describe an interface, pick a structural system, and inspect a live
          rendered preview paired with clean React TSX code.
        </p>
      </div>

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
          <div className="lg:col-span-6">
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Interface Brief
            </label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          <div className="lg:col-span-4">
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Visual System
            </label>
            <select
              value={styleMode}
              onChange={(e) => setStyleMode(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option>Jengo Brutalist (Black / Yellow / Paper)</option>
              <option>Swiss Editorial Paper Minimalist</option>
              <option>High-Contrast Dark Engineering Console</option>
            </select>
          </div>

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
        <div className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm">
          {error}
        </div>
      )}

      {/* Output Stage */}
      <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DCDACF] flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F5]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab("preview")}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 inline-flex items-center gap-1.5 ${
                tab === "preview"
                  ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                  : "border-[#DCDACF]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </button>
            <button
              onClick={() => setTab("code")}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 inline-flex items-center gap-1.5 ${
                tab === "code"
                  ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                  : "border-[#DCDACF]"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>React TSX</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewport("desktop")}
              aria-label="Desktop viewport"
              className={`p-1.5 rounded-[6px] border-2 ${
                viewport === "desktop"
                  ? "bg-[#FFD100] border-[#0A0A0A]"
                  : "border-[#DCDACF]"
              }`}
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport("mobile")}
              aria-label="Mobile viewport"
              className={`p-1.5 rounded-[6px] border-2 ${
                viewport === "mobile"
                  ? "bg-[#FFD100] border-[#0A0A0A]"
                  : "border-[#DCDACF]"
              }`}
            >
              <Smartphone className="w-4 h-4" />
            </button>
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
          <div className="p-12 text-center space-y-2">
            <div className="font-display text-lg font-bold">
              UI Canvas Standby
            </div>
            <p className="text-sm text-[#6B6A63]">
              Describe your screen or select a preset above, then click Generate
              UI.
            </p>
          </div>
        ) : tab === "preview" ? (
          <div className="p-6 bg-[#DCDACF]/35 flex justify-center">
            <iframe
              title={generated.componentName}
              sandbox="allow-scripts"
              srcDoc={buildSrcDoc(generated.previewHtml)}
              className={`bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px] h-[460px] transition-all ${
                viewport === "mobile" ? "w-[375px]" : "w-full"
              }`}
            />
          </div>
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
    </div>
  );
}
