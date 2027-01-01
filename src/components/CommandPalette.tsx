import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { JENGA_TOOLS } from "../data/seedData";
import { ToolId } from "../types/jenga";
import { ToolMotifIcon } from "./JengoIcons";

interface CommandPaletteProps {
  open: boolean;
  activeTool: ToolId;
  onClose: () => void;
  onSelectTool: (id: ToolId) => void;
}

interface PaletteEntry {
  id: ToolId;
  index: string;
  name: string;
  tagline: string;
  stage: string;
}

const ALL_ENTRIES: PaletteEntry[] = [
  {
    id: "overview",
    index: "00",
    name: "Suite Overview",
    tagline: "All 12 JengaForge workspaces & live ledger metrics",
    stage: "Home",
  },
  ...JENGA_TOOLS.map((t) => ({
    id: t.id,
    index: t.index,
    name: t.name,
    tagline: t.tagline,
    stage: t.stage,
  })),
];

export function CommandPalette({
  open,
  activeTool,
  onClose,
  onSelectTool,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ENTRIES;
    return ALL_ENTRIES.filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) ||
        entry.tagline.toLowerCase().includes(q) ||
        entry.stage.toLowerCase().includes(q) ||
        entry.index.includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (matches.length ? (c + 1) % matches.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) =>
        matches.length ? (c - 1 + matches.length) % matches.length : 0
      );
    } else if (e.key === "Enter" && matches[cursor]) {
      e.preventDefault();
      onSelectTool(matches[cursor].id);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-[#0A0A0A]/55"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick workspace switcher"
    >
      <div
        className="w-full max-w-xl border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="h-1.5 w-full jengo-hazard-stripe" />

        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#DCDACF]">
          <Search className="w-4 h-4 text-[#6B6A63] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any of the 12 JengaForge workspaces..."
            className="flex-1 bg-transparent text-sm text-[#0A0A0A] placeholder:text-[#6B6A63] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close switcher"
            className="p-1 border border-[#DCDACF] rounded-[4px] hover:border-[#0A0A0A]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-[#DCDACF]">
          {matches.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B6A63]">
              No workspace matches &ldquo;{query}&rdquo;.
            </div>
          ) : (
            matches.map((item, idx) => {
              const isHighlighted = idx === cursor;
              const isCurrent = item.id === activeTool;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setCursor(idx)}
                  onClick={() => {
                    onSelectTool(item.id);
                    onClose();
                  }}
                  className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                    isHighlighted ? "bg-[#FFF6C9]" : "bg-[#FAF9F5]"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-[6px] border border-[#0A0A0A] flex items-center justify-center shrink-0 ${
                      isCurrent ? "bg-[#FFD100]" : "bg-[#FAF9F5]"
                    }`}
                  >
                    <ToolMotifIcon id={item.id} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#6B6A63] tabular-nums">
                        {item.index}
                      </span>
                      <span className="font-display font-bold text-sm text-[#0A0A0A] truncate">
                        {item.name}
                      </span>
                      {isCurrent && (
                        <span className="font-mono text-[10px] uppercase text-[#6B6A63]">
                          · Current
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#6B6A63] truncate">
                      {item.tagline}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#6B6A63] shrink-0" />
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#DCDACF] bg-[#FAF9F5] flex items-center justify-between text-[11px] font-mono text-[#6B6A63]">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
