import { downloadGrowthJson, promptShortlist } from "../../lib/suiteGrowthTools";
import React, { useMemo, useState } from "react";
import { Check, Copy, Plus, Search, Trash2, X } from "lucide-react";
import { PromptListing } from "../../types/jenga";
import { filterPromptCatalog, selectVisiblePrompt, type PromptCatalogFacets } from "../../lib/promptSokoCatalog";

interface PromptSokoProps {
  listings: PromptListing[];
  currentUserId?: string;
  onPurchase: (id: string) => void;
  onAddListing: (listing: Omit<PromptListing, "id" | "sales" | "owned">) => void;
  onDeleteListing?: (id: string) => void;
}

const CATEGORIES: Array<"All" | PromptListing["category"]> = [
  "All",
  "Agent Skills",
  "System Prompts",
  "Visual Workflows",
  "Coding",
];

export function PromptSoko({
  listings,
  currentUserId,
  onPurchase,
  onAddListing,
  onDeleteListing,
}: PromptSokoProps) {
  const [category, setCategory] = useState<"All" | PromptListing["category"]>("All");
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState<PromptCatalogFacets["availability"]>("all");
  const [sort, setSort] = useState<PromptCatalogFacets["sort"]>("default");
  const [selectedId, setSelectedId] = useState<string | null>(
    listings[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] =
    useState<PromptListing["category"]>("Agent Skills");
  const [newAuthor, setNewAuthor] = useState("Creator Studio");
  const [newPriceKes, setNewPriceKes] = useState("950");
  const [newSummary, setNewSummary] = useState("");
  const [newTemplate, setNewTemplate] = useState("");

  const filtered = useMemo(() => filterPromptCatalog(listings, {
    category, query: search, availability, sort,
  }), [listings, category, search, availability, sort]);
  const activeListing = selectVisiblePrompt(filtered, selectedId);

  const resetFilters = () => {
    setCategory("All");
    setSearch("");
    setAvailability("all");
    setSort("default");
  };

  const isOwner = Boolean(
    activeListing?.authorId &&
      currentUserId &&
      activeListing.authorId === currentUserId
  );

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTemplate.trim()) return;
    const kes = Math.max(100, Number(newPriceKes) || 500);
    onAddListing({
      title: newTitle.trim(),
      category: newCategory,
      author: newAuthor.trim() || "Jengo Builder",
      priceKes: kes,
      priceUsd: Math.max(1, Math.round(kes / 130)),
      summary:
        newSummary.trim() ||
        "Production prompt & skill specification published on PromptSoko.",
      promptTemplate: newTemplate.trim(),
    });
    setNewTitle("");
    setNewSummary("");
    setNewTemplate("");
    setShowCreate(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            01 · Marketplace
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            PromptSoko
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Explore system prompts, agent skills, and visual workflows. Demo unlocks do not move money.
          </p>
        </div>

        <button
          onClick={() => setShowCreate((v) => !v)}
          className="px-4 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold hover:bg-[#FFF6C9] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showCreate ? "Close Form" : "List Prompt / Skill"}</span>
        </button>
      </div>

      {/* Create Listing Drawer */}
      {showCreate && (
        <form
          onSubmit={handlePublish}
          className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FFF6C9]/40 p-6 space-y-4"
        >
          <div className="font-display text-lg font-bold">
            Publish to PromptSoko
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Listing title (e.g. KRA eTIMS Validator)"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px] placeholder:text-[#6B6A63]"
            />
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(e.target.value as PromptListing["category"])
              }
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            >
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="Author"
                className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
              />
              <input
                type="number"
                min={100}
                value={newPriceKes}
                onChange={(e) => setNewPriceKes(e.target.value)}
                placeholder="KES"
                className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px] tabular-nums"
              />
            </div>
          </div>
          <input
            type="text"
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="One-line outcome summary"
            className="w-full px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px] placeholder:text-[#6B6A63]"
          />
          <textarea
            rows={4}
            required
            value={newTemplate}
            onChange={(e) => setNewTemplate(e.target.value)}
            placeholder="Paste full system prompt or agent skill instructions..."
            className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px] placeholder:text-[#6B6A63]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold hover:opacity-90"
            >
              Ship Listing
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 transition-colors whitespace-nowrap ${
                category === cat
                  ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                  : "bg-transparent text-[#0A0A0A] border-[#DCDACF] hover:border-[#0A0A0A]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#6B6A63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search catalog"
            placeholder="Search skills or authors..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px] placeholder:text-[#6B6A63]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label>
          Access{" "}
          <select className="rounded border-2 border-[#DCDACF] bg-transparent p-1" value={availability}
            onChange={(e) => setAvailability(e.target.value as PromptCatalogFacets["availability"])}>
            <option value="all">All listings</option>
            <option value="unlocked">Unlocked</option>
            <option value="preview">Preview only</option>
          </select>
        </label>
        <label>
          Sort{" "}
          <select className="rounded border-2 border-[#DCDACF] bg-transparent p-1" value={sort}
            onChange={(e) => setSort(e.target.value as PromptCatalogFacets["sort"])}>
            <option value="default">Catalog order</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="title">Title: A–Z</option>
          </select>
        </label>
        <button type="button" disabled={!filtered.length} className="underline disabled:opacity-50"
          onClick={() => downloadGrowthJson("promptsoko-shortlist.json", promptShortlist(filtered))}>
          Download filtered shortlist (JSON)
        </button>
        <span aria-live="polite">{filtered.length} {filtered.length === 1 ? "listing" : "listings"}</span>
        {(category !== "All" || search || availability !== "all" || sort !== "default") && (
          <button type="button" onClick={resetFilters} className="underline">Reset filters</button>
        )}
      </div>

      {/* Split Grid: Catalog + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 && <p className="text-sm text-[#6B6A63]">No listings match these filters.</p>}
          {filtered.map((item) => {
            const isSelected = activeListing?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  setConfirmDeleteId(null);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(item.id);
                    setConfirmDeleteId(null);
                  }
                }}
                className={`p-5 rounded-[8px] border-2 cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-[#FFF6C9] border-[#0A0A0A]"
                    : "bg-[#FAF9F5] border-[#DCDACF] hover:border-[#0A0A0A]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[11px] text-[#6B6A63] uppercase tracking-[0.08em]">
                      {item.category} · {item.author} · {item.sales} demo unlocks
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0A0A0A] mt-1">
                      {item.title}
                    </h3>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="font-display text-lg font-bold text-[#0A0A0A]">
                      KES {item.priceKes.toLocaleString()}
                    </div>
                    <div className="font-mono text-[11px] text-[#6B6A63]">
                      ${item.priceUsd} USD
                    </div>
                  </div>
                </div>
                <p className="text-sm text-[#6B6A63] mt-2 leading-relaxed">
                  {item.summary}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs font-mono">
                  <span className={item.owned ? "text-[#0A0A0A] font-semibold" : "text-[#6B6A63]"}>
                    {item.owned ? "UNLOCKED IN TOOLBOX" : "PREVIEW AVAILABLE"}
                  </span>
                  <span className="underline">Inspect Spec</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Inspector Panel */}
        <div className="lg:col-span-5 border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-6 lg:sticky lg:top-24 space-y-5">
          {activeListing ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6A63]">
                    Skill Specification · {activeListing.category}
                  </div>
                  {isOwner && onDeleteListing && (
                    confirmDeleteId === activeListing.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteListing(activeListing.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 bg-[#0A0A0A] text-[#FFD100] rounded-[4px] font-mono text-[10px] uppercase"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 border border-[#0A0A0A] rounded-[4px] font-mono text-[10px] uppercase"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(activeListing.id)}
                        className="inline-flex items-center gap-1 text-xs font-mono text-[#6B6A63] hover:text-[#0A0A0A]"
                        title="Delete listing"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )
                  )}
                </div>
                <h2 className="font-display text-2xl font-bold mt-1">
                  {activeListing.title}
                </h2>
                <p className="text-sm text-[#6B6A63] mt-2">
                  {activeListing.summary}
                </p>
              </div>

              <div className="border-2 border-[#0A0A0A] rounded-[6px] bg-[#0A0A0A] text-[#FAF9F5] p-4 space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-[#FFD100]">
                  <span>
                    {activeListing.owned
                      ? "Full Prompt Payload"
                      : "Preview Snippet"}
                  </span>
                  {activeListing.owned && (
                    <button
                      onClick={() =>
                        handleCopy(activeListing.promptTemplate, activeListing.id)
                      }
                      className="inline-flex items-center gap-1 text-[#FAF9F5] hover:text-[#FFD100]"
                    >
                      {copiedId === activeListing.id ? (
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
                  )}
                </div>
                <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#FAF9F5]/90">
                  {activeListing.owned
                    ? activeListing.promptTemplate
                    : `${activeListing.promptTemplate.slice(0, 140)}...\n\n[Unlock full skill architecture to copy & deploy]`}
                </pre>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#DCDACF]">
                <div className="tabular-nums">
                  <div className="font-mono text-[11px] text-[#6B6A63] uppercase">
                    License Price
                  </div>
                  <div className="font-display text-xl font-bold">
                    KES {activeListing.priceKes.toLocaleString()}
                  </div>
                </div>
                {activeListing.owned ? (
                  <button
                    onClick={() =>
                      handleCopy(activeListing.promptTemplate, activeListing.id)
                    }
                    className="px-5 py-2.5 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold"
                  >
                    {copiedId === activeListing.id ? "Copied to Clipboard" : "Copy Owned Skill"}
                  </button>
                ) : (
                  <button
                    onClick={() => onPurchase(activeListing.id)}
                    className="px-5 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold hover:bg-[#FFF6C9] transition-colors"
                  >
                    Simulate Unlock
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-[#6B6A63]">
              Select a listing to inspect its prompt specification.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
