import React, { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Download, Plus, Trash2 } from "lucide-react";
import { ContextBlock } from "../../types/jenga";
import { CLOUD_CONTEXT_CONTENT_LIMIT } from "../../lib/contextBlockWrites";
import { compileContextPacket, CONTEXT_BLOCK_LIMIT, CONTEXT_FORMATS, CONTEXT_TITLE_LIMIT, downloadContextPacket, type ContextFormat } from "../../lib/contextPacket";

interface JengaContextProps {
  blocks: ContextBlock[];
  cloudSaved: boolean;
  onToggleBlock: (id: string) => Promise<void>;
  onMoveBlock: (index: number, dir: -1 | 1) => Promise<void>;
  onDeleteBlock: (id: string) => Promise<void>;
  onAddBlock: (block: Omit<ContextBlock, "id">) => Promise<void>;
}

export function JengaContext({
  blocks,
  cloudSaved,
  onToggleBlock,
  onMoveBlock,
  onDeleteBlock,
  onAddBlock,
}: JengaContextProps) {
  const [format, setFormat] = useState<ContextFormat>("xml");
  const [newTitle, setNewTitle] = useState("");
  const [newKind, setNewKind] = useState<ContextBlock["kind"]>("Domain Docs");
  const [newContent, setNewContent] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const contentLimit = cloudSaved ? CLOUD_CONTEXT_CONTENT_LIMIT : CONTEXT_BLOCK_LIMIT;
  const contentTooLong = newContent.length > contentLimit;

  async function runChange(action: () => Promise<void>) {
    setSaving(true);
    setStatus("");
    try {
      await action();
      setStatus("Change applied.");
    } catch {
      setStatus("Could not save this change. Check your connection and retry.");
    } finally {
      setSaving(false);
    }
  }

  const output = useMemo(() => {
    try {
      return { result: compileContextPacket(blocks, format), error: "" };
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : "Couldn't compile the context packet." };
    }
  }, [blocks, format]);

  const copyPacket = async () => {
    if (!output.result) return;
    try {
      await navigator.clipboard.writeText(output.result.packet);
      setStatus("Copied.");
    } catch {
      setStatus("Couldn't copy to the clipboard. Download the packet instead.");
    }
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || blocks.length >= 100 || !newTitle.trim() || !newContent.trim() || contentTooLong) return;
    void runChange(async () => {
      await onAddBlock({
        title: newTitle.trim(),
        kind: newKind,
        weight: "High",
        enabled: true,
        content: newContent,
        order: blocks.length,
      });
      setNewTitle("");
      setNewContent("");
    });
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
            Build a reusable context packet from enabled blocks in the order shown. Compile, preview, and export locally without sending your blocks to an AI model.
            {cloudSaved
              ? " Signed-in blocks save to your private account."
              : " Sign in with Google to save blocks across sessions. Guest edits stay in this browser visit."}
          </p>
        </div>

        <div className="border-2 border-[#0A0A0A] rounded-[8px] px-4 py-3 bg-[#FAF9F5] tabular-nums shrink-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63]">
            Export size estimate
          </div>
          <div className="font-display text-xl font-bold">
            {output.result ? `${output.result.activeCount} blocks · ~${output.result.estimatedTokens.toLocaleString()} tokens` : "No export"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Stack Builder */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-3">
            {blocks.length === 0 && (
              <div role="status" className="border-2 border-[#DCDACF] rounded-[8px] p-5 space-y-1">
                <p className="font-semibold">No context blocks yet.</p>
                <p className="text-sm text-[#6B6A63]">
                  Add a block to compile a packet.
                  {cloudSaved ? " Saved blocks stay private to your account." : " Sign in if you want these blocks stored in the cloud."}
                </p>
              </div>
            )}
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
                      disabled={saving}
                      onChange={() => void runChange(() => onToggleBlock(block.id))}
                      className="w-4 h-4 accent-[#0A0A0A]"
                    />
                    <span className="font-display font-bold text-base truncate">
                      {block.title}
                    </span>
                  </label>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => void runChange(() => onMoveBlock(idx, -1))}
                      aria-label={`Move ${block.title} up`}
                      disabled={saving || idx === 0}
                      className="p-1 border border-[#DCDACF] rounded hover:border-[#0A0A0A]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => void runChange(() => onMoveBlock(idx, 1))}
                      aria-label={`Move ${block.title} down`}
                      disabled={saving || idx === blocks.length - 1}
                      className="p-1 border border-[#DCDACF] rounded hover:border-[#0A0A0A]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={saving}
                      onClick={() => void runChange(() => onDeleteBlock(block.id))}
                      aria-label={`Delete ${block.title}`}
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
                aria-label="Block title"
                  disabled={saving}
                maxLength={CONTEXT_TITLE_LIMIT}
                required
                placeholder="Block title"
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
              />
              <select
                disabled={saving}
                aria-label="Block type"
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
              disabled={saving}
              aria-label="Block content"
              aria-describedby="context-content-limit"
              aria-invalid={contentTooLong || undefined}
              required
              placeholder="Paste rule, schema, or domain fact..."
              className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <p id="context-content-limit" className="text-xs text-[#6B6A63]">
              {newContent.length.toLocaleString("en-KE")} / {contentLimit.toLocaleString("en-KE")} characters.
              {contentTooLong && " Shorten or split this block before saving. Your draft has not been changed."}
            </p>
            <button
              type="submit"
              disabled={saving || blocks.length >= 100 || contentTooLong}
              className="px-4 py-2 bg-[#FAF9F5] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase tracking-[0.08em] font-semibold inline-flex items-center gap-1.5 hover:bg-[#FFF6C9]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Append Block</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 min-w-0 space-y-4">
          <div className="border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-3">
            <label className="block text-sm font-bold">
              Export format
              <select
                value={format}
                onChange={(event) => { setStatus(""); setFormat(event.target.value as ContextFormat); }}
                className="block w-full mt-1 px-3 py-2 border-2 rounded-[6px]"
              >
                {Object.entries(CONTEXT_FORMATS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <p className="text-xs text-[#6B6A63]">
              Only enabled blocks are exported, in the displayed order. Token count is a rough character-based estimate, not a model tokenizer.
            </p>
            {output.result ? (
              <div className="flex flex-wrap gap-2">
                <button onClick={copyPacket} className="px-3 py-2 rounded-[6px] border-2 inline-flex items-center gap-2 text-sm">
                  <Copy className="w-4 h-4" /> Copy packet
                </button>
                <button
                  onClick={() => {
                    if (!output.result) return;
                    downloadContextPacket(output.result.packet, format);
                    setStatus("Download started.");
                  }}
                  className="px-3 py-2 rounded-[6px] border-2 bg-[#FFD100] inline-flex items-center gap-2 text-sm font-semibold"
                >
                  <Download className="w-4 h-4" /> Download packet
                </button>
              </div>
            ) : <p role="status" className="text-sm">{output.error}</p>}
            {blocks.length >= 100 && <p className="text-sm">Up to 100 blocks are shown. Remove one before adding another.</p>}
            {status && <p role="status" className="text-sm">{status}</p>}
          </div>
          {output.result && (
            <div className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#0A0A0A] text-[#FAF9F5] p-4 space-y-2">
              <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#FFD100]">Compiled {CONTEXT_FORMATS[format]} context packet</h2>
              <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap break-words max-h-[540px] overflow-auto text-[#FAF9F5]/90">
                {output.result.packet}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
