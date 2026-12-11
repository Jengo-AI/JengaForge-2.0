import { compileVisualPrompt, VISUAL_DNA_FIELDS, type VisualDNA, type VisualOutput } from "../../lib/creativeWorkbench";
import { aiFetch } from "../../lib/aiFetch";
import React, { useState } from "react";
import { Check, Copy, Loader2, Upload, Wand2 } from "lucide-react";
import { VIZ_PRESET_ASSETS } from "../../data/seedData";

interface RemixResult {
  sourceAnalysis: string;
  remixPrompt: string;
  negativePrompt: string;
  paletteHexes: string[];
  lightingSpec: string;
  compositionNotes: string[];
  blueprintSvg: string;
}

const STYLES = [
  "Swiss-Nairobi Screenprint (Flat Black + Yellow + Paper)",
  "Architectural Blueprint CAD Drafting",
  "Monochrome Leica Documentary Editorial",
  "Industrial Brutalist Packaging Mockup",
];

export function VizPromptsStudio() {
  const [selectedAsset, setSelectedAsset] = useState(VIZ_PRESET_ASSETS[0].path);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>("image/jpeg");

  const [targetStyle, setTargetStyle] = useState(STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState("4:3");
  const [directive, setDirective] = useState(
    "Keep the main diagonal roof silhouette and foreground shadow geometry, but convert textures into flat matte screenprint ink layers."
  );

  const [visualDNA, setVisualDNA] = useState<VisualDNA>({});
  const [visualOutput, setVisualOutput] = useState<VisualOutput>("image");
  const [briefRatio, setBriefRatio] = useState("4:3");
  const visualExport = compileVisualPrompt(visualOutput, visualDNA, briefRatio, directive);
  const downloadVisualBrief = () => {
    const blob = new Blob([JSON.stringify(visualExport, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vizprompts-visual-brief.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remix, setRemix] = useState<RemixResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedMime(file.type || "image/png");
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setUploadedPreview(result);
      const base64 = result.split(",")[1];
      setUploadedBase64(base64 || null);
    };
    reader.readAsDataURL(file);
  };

  const runRemix = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiFetch("/api/ai/viz-remix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: uploadedBase64 || undefined,
          mimeType: uploadedMime,
          assetPath: uploadedBase64 ? undefined : selectedAsset,
          targetStyle,
          remixDirective: directive,
          aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Visual remix failed.");
      setRemix(data.remix);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to analyze visual."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = async () => {
    if (!remix) return;
    try {
      await navigator.clipboard.writeText(remix.remixPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  const activeImgSrc = uploadedPreview || selectedAsset;

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DCDACF] pb-6">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
          04 · Visual-to-Visual Remix
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
          VizPrompts Studio
        </h1>
        <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
          Feed a reference frame or upload your own visual to extract structural
          geometry, palette tokens, an SVG composition blueprint, and a
          deterministic remix prompt.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-12 border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-5 space-y-4" aria-labelledby="visual-dna-title">
          <h2 id="visual-dna-title" className="font-display text-lg font-bold">Visual DNA brief</h2>
          <p className="text-sm text-[#6B6A63]">Describe the reference yourself. The local brief includes the selected ratio and the remix directive below, but never the source image. No model analyzes or generates media here.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {VISUAL_DNA_FIELDS.map(([key, label]) => (
              <label key={key} className="text-sm font-semibold">
                {label}
                <input value={visualDNA[key] ?? ""} onChange={(e) => setVisualDNA((prev) => ({ ...prev, [key]: e.target.value }))} maxLength={240} className="block w-full mt-1 px-2 py-1 rounded-[6px] border border-[#0A0A0A] font-normal" />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <label htmlFor="visual-output" className="text-sm font-semibold">Prompt target</label>
            <select id="visual-output" value={visualOutput} onChange={(e) => setVisualOutput(e.target.value as VisualOutput)} className="border-2 border-[#0A0A0A] rounded-[6px] px-2 py-1 text-sm">
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>
            <label htmlFor="visual-brief-ratio" className="text-sm font-semibold">Brief aspect ratio</label>
            <select id="visual-brief-ratio" value={briefRatio} onChange={(e) => setBriefRatio(e.target.value)} className="border-2 border-[#0A0A0A] rounded-[6px] px-2 py-1 text-sm">
              {["4:3", "16:9", "9:16", "1:1"].map((ratio) => <option key={ratio}>{ratio}</option>)}
            </select>
            <button type="button" onClick={downloadVisualBrief} className="border-2 border-[#0A0A0A] rounded-[6px] px-3 py-1 text-sm font-semibold">Download brief JSON</button>
          </div>
          <textarea aria-label="Compiled visual prompt" readOnly value={visualExport.prompt} rows={5} className="w-full border border-[#DCDACF] rounded-[6px] p-2 text-sm font-mono" />
        </section>
        {/* Source Visual + Controls */}
        <div className="lg:col-span-5 space-y-4 border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
              Source Reference Frame
            </span>
            <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.08em] px-2.5 py-1 border-2 border-[#0A0A0A] rounded-[6px] hover:bg-[#FFF6C9]">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Preset switcher */}
          <div className="grid grid-cols-2 gap-2">
            {VIZ_PRESET_ASSETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setUploadedPreview(null);
                  setUploadedBase64(null);
                  setSelectedAsset(preset.path);
                }}
                className={`p-2 text-left rounded-[6px] border-2 text-xs transition-colors ${
                  !uploadedPreview && selectedAsset === preset.path
                    ? "bg-[#FFF6C9] border-[#0A0A0A] font-semibold"
                    : "bg-transparent border-[#DCDACF] hover:border-[#0A0A0A]"
                }`}
              >
                <div className="truncate">{preset.label}</div>
              </button>
            ))}
          </div>

          <div className="aspect-[4/3] w-full rounded-[6px] border-2 border-[#0A0A0A] overflow-hidden bg-[#DCDACF]/30">
            <img
              src={activeImgSrc}
              alt="Source reference visual for remixing"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Target Remix Style
            </label>
            <select
              value={targetStyle}
              onChange={(e) => setTargetStyle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {["4:3", "16:9", "1:1"].map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                className={`py-1.5 text-xs font-mono border-2 rounded-[6px] ${
                  aspectRatio === ratio
                    ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                    : "bg-transparent border-[#DCDACF]"
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Remix Directive
            </label>
            <textarea
              rows={3}
              value={directive}
              onChange={(e) => setDirective(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          <button
            onClick={runRemix}
            disabled={loading}
            className="w-full py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Wand2 className="w-4 h-4" />
            )}
            <span>Synthesize Visual Remix Spec</span>
          </button>
        </div>

        {/* Remix Output */}
        <div className="lg:col-span-7 space-y-5">
          {error && (
            <div className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm">
              {error}
            </div>
          )}

          {!remix ? (
            <div className="border-2 border-[#DCDACF] rounded-[8px] p-10 text-center space-y-3 bg-[#FAF9F5]">
              <div className="font-display text-lg font-bold">
                Ready for Visual Extraction
              </div>
              <p className="text-sm text-[#6B6A63] max-w-md mx-auto">
                Click &ldquo;Synthesize Visual Remix Spec&rdquo; to inspect the
                source composition with Gemini multimodal analysis and generate
                a remixed blueprint.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Structural Blueprint + Palette */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5] space-y-2">
                  <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
                    Composition Blueprint
                  </div>
                  <img
                    className="w-full aspect-[4/3] object-contain border border-[#DCDACF] rounded-[4px] bg-[#FAF9F5]"
                    alt="Generated composition blueprint"
                    src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(remix.blueprintSvg)}`}
                  />
                </div>

                <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5] space-y-4">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-2">
                      Extracted Remix Palette
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {remix.paletteHexes.map((hex, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-1.5 border border-[#0A0A0A] rounded-[4px] px-2 py-1 text-xs font-mono"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-[2px] border border-[#0A0A0A]"
                            style={{ backgroundColor: hex }}
                          />
                          <span>{hex}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
                      Lighting Spec
                    </div>
                    <p className="text-sm mt-1">{remix.lightingSpec}</p>
                  </div>
                  <div>
                    <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
                      Source Geometry Readout
                    </div>
                    <p className="text-sm text-[#6B6A63] mt-1">
                      {remix.sourceAnalysis}
                    </p>
                  </div>
                </div>
              </div>

              {/* Prompt Card */}
              <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#0A0A0A] text-[#FAF9F5] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#FFD100]">
                    Generated Visual Remix Prompt
                  </span>
                  <button
                    onClick={copyPrompt}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FAF9F5] hover:text-[#FFD100]"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm font-mono leading-relaxed">
                  {remix.remixPrompt}
                </p>
                <div className="pt-2 border-t border-[#FAF9F5]/20 text-xs font-mono text-[#DCDACF]">
                  Negative constraints: {remix.negativePrompt}
                </div>
              </div>

              {/* Composition Notes */}
              <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5]">
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-2">
                  Composition Shifts
                </div>
                <ul className="space-y-1.5 text-sm">
                  {remix.compositionNotes.map((note, idx) => (
                    <li key={idx}>· {note}</li>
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
