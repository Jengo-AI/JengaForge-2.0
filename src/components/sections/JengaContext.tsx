import { aiFetch } from "../../lib/aiFetch";
import React, { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Layers, Loader2, Plus, Trash2 } from "lucide-react";
import { ContextBlock } from "../../types/jenga";

interface JengaContextProps {
  blocks: ContextBlock[];
  onToggleBlock: (id: string) => void;
  onMoveBlock: (index: number, dir: -1 | 1) => void;
  onDeleteBlock: (id: string) => void;
  onAddBlock: (block: Omit<ContextBlock, "id">) => void;
}

interface CompiledResult {
  compiledPacket: string;
  tokenSavingsPct: number;
  auditFindings: string[];
  testOutput: string;
}

export function JengaContext({
  blocks,
  onToggleBlock,
  onMoveBlock,
  onDeleteBlock,
  onAddBlock,
}: JengaContextProps) {
  const [testQuery, setTestQuery] = useState(
    "Write a 2-sentence release note for KahawaPay supporting KES 1,500 PromptSoko payouts."
  );
  const [newTitle, setNewTitle] = useState("");
  const [newKind, setNewKind] = useState<ContextBlock["kind"]>("Domain Docs");
  const [newContent, setNewContent] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [compiled, setCompiled] = useState<CompiledResult | null>(null);
  const [copied, setCopied] = useState(false);

  const activeBlocks = useMemo(
    () => blocks.filter((b) => b.enabled),
    [blocks]
  );

  const estTokens = useMemo(() => {
    const chars = activeBlocks.reduce(
      (sum, b) => sum + b.title.length + b.content.length,
      0
    );
    return Math.ceil(chars / 4);
  }, [activeBlocks]);

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddBlock({
      title: newTitle.trim(),
      kind: newKind,
      weight: "High",
      enabled: true,
      content: newContent.trim(),
      order: blocks.length,
    });
    setNewTitle("");
    setNewContent("");
  };

  const compileContext = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiFetch("/api/ai/context-compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: activeBlocks,
          testQuery,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Compilation failed.");
      setCompiled(data.compiled);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compile context stack."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyPacket = async () => {
    if (!compiled) return;
    try {
      await navigator.clipboard.writeText(compiled.compiledPacket);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            05 · Context Engineering
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            JengaContext
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Stack, reorder, and weight system context blocks. Audit conflicts,
            compress redundant tokens, and verify model grounding before deploy.
          </p>
        </div>

        <div className="border-2 border-[#0A0A0A] rounded-[8px] px-4 py-3 bg-[#FAF9F5] tabular-nums shrink-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63]">
            Active Stack Budget
          </div>
          <div className="font-display text-xl font-bold">
            {activeBlocks.length} blocks · ~{estTokens.toLocaleString()} tokens
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Stack Builder */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-3">
            {blocks.map((block, idx) => (
              <div
                key={block.id}
                className={`p-4 rounded-[8px] border-2 transition-colors ${
                  block.enabled
                    ? "bg-[#FAF9F5] border-[#0A0A0A]"
                    : "bg-[#FAF9F5]/60 border-[#DCDACF] opacity-70"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={block.enabled}
                      onChange={() => onToggleBlock(block.id)}
                      className="w-4 h-4 accent-[#0A0A0A]"
                    />
                    <span className="font-display font-bold text-base truncate">
                      {block.title}
                    </span>
                  </label>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onMoveBlock(idx, -1)}
                      aria-label="Move block up"
                      className="p-1 border border-[#DCDACF] rounded hover:border-[#0A0A0A]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onMoveBlock(idx, 1)}
                      aria-label="Move block down"
                      className="p-1 border border-[#DCDACF] rounded hover:border-[#0A0A0A]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteBlock(block.id)}
                      aria-label="Delete block"
                      className="p-1 border border-[#DCDACF] rounded hover:border-[#0A0A0A]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63] mt-1">
                  {block.kind} · Priority: {block.weight}
                </div>
                <p className="text-sm text-[#0A0A0A]/85 mt-2 font-mono leading-relaxed">
                  {block.content}
                </p>
              </div>
            ))}
          </div>

          {/* Add new block */}
          <form
            onSubmit={handleAddBlock}
            className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FFF6C9]/30 space-y-3"
          >
            <div className="font-mono text-xs uppercase tracking-[0.08em] font-semibold">
              Add Context Block
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Block title"
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
              />
              <select
                value={newKind}
                onChange={(e) =>
                  setNewKind(e.target.value as ContextBlock["kind"])
                }
                className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
              >
                <option value="System Rules">System Rules</option>
                <option value="Domain Docs">Domain Docs</option>
                <option value="Few-Shot">Few-Shot</option>
                <option value="Constraints">Constraints</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Paste rule, schema, or domain fact..."
              className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#FAF9F5] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center gap-1.5 hover:bg-[#FFF6C9]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Append Block</span>
            </button>
          </form>
        </div>

        {/* Right: Test Query & Compiled Packet */}
        <div className="lg:col-span-6 space-y-4">
          <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-3">
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
              Grounding Test Query
            </label>
            <textarea
              rows={2}
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <button
              onClick={compileContext}
              disabled={loading || activeBlocks.length === 0}
              className="w-full py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Layers className="w-4 h-4" />
              )}
              <span>Compile &amp; Audit Context Stack</span>
            </button>
          </div>

          {error && (
            <div className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm">
              {error}
            </div>
          )}

          {compiled && (
            <div className="space-y-4">
              <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FFF6C9] space-y-2">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em]">
                  <span className="font-bold">Conflict &amp; Signal Audit</span>
                  <span className="tabular-nums font-bold">
                    {compiled.tokenSavingsPct}% compression
                  </span>
                </div>
                <ul className="space-y-1 text-sm">
                  {compiled.auditFindings.map((f, i) => (
                    <li key={i}>· {f}</li>
                  ))}
                </ul>
              </div>

              <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5] space-y-2">
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63]">
                  Grounded Test Query Output
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {compiled.testOutput}
                </p>
              </div>

              <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#0A0A0A] text-[#FAF9F5] p-4 space-y-2">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] text-[#FFD100]">
                  <span>Compiled XML Context Packet</span>
                  <button
                    onClick={copyPacket}
                    className="inline-flex items-center gap-1 text-[#FAF9F5] hover:text-[#FFD100]"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#FAF9F5]/90">
                  {compiled.compiledPacket}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
