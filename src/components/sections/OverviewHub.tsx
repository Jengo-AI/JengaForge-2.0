import React, { useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { CreatorStage, ToolId } from "../../types/jenga";
import { JENGA_TOOLS } from "../../data/seedData";
import { CraneMark, ToolMotifIcon } from "../JengoIcons";
import { WaitlistForm } from "../WaitlistForm";

interface OverviewHubProps {
  onSelectTool: (id: ToolId) => void;
  ownedSkillsCount: number;
  vibeCount: number;
  bookCount: number;
  ledgerTotalKes: number;
  showWaitlist?: boolean;
}

export function OverviewHub({
  onSelectTool,
  ownedSkillsCount,
  vibeCount,
  bookCount,
  ledgerTotalKes,
  showWaitlist = false,
}: OverviewHubProps) {
  const [stageFilter, setStageFilter] = useState<"All" | CreatorStage>("All");
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const trimmedQuery = query.trim();
  const filtersActive = stageFilter !== "All" || trimmedQuery !== "";

  const resetFilters = () => {
    setQuery("");
    setStageFilter("All");
    searchInput.current?.focus();
  };

  const filteredTools = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    return JENGA_TOOLS.filter((tool) => {
      const matchesStage =
        stageFilter === "All" || tool.stage === stageFilter;
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [stageFilter, trimmedQuery]);

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] overflow-hidden">
        <div className="h-2 w-full jengo-hazard-stripe" />
        <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
              Bunifu Suite · Construction-Grade AI Infrastructure
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.06] text-[#0A0A0A] text-balance">
              Plan, build and prepare creator work in one toolbox.
            </h1>
            <p className="text-[15px] leading-relaxed text-[#6B6A63] max-w-2xl">
              Explore {JENGA_TOOLS.length} workspaces for AI creation and product building, including context packets,
              thumbnail and metadata drafting, and workflow planning. The public beta uses local examples
              for community, analytics and payments.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onSelectTool("jengaprompts")}
                className="px-5 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold hover:bg-[#FFF6C9] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>Open JengaPrompts</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onSelectTool("jengacontext")}
                className="px-5 py-2.5 bg-transparent text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold hover:bg-[#FFF6C9] transition-colors whitespace-nowrap"
              >
                Open JengaContext
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 border-2 border-[#0A0A0A] rounded-[6px] bg-[#0A0A0A] text-[#FAF9F5] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#FFD100]">
                Suite Ledger
              </span>
              <CraneMark className="w-5 h-5 text-[#FFD100]" />
            </div>
            <div className="grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#DCDACF]">
                  Workspaces
                </div>
                <div className="font-display text-2xl font-bold mt-0.5">{JENGA_TOOLS.length}</div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#DCDACF]">
                  Demo skills
                </div>
                <div className="font-display text-2xl font-bold mt-0.5">
                  {ownedSkillsCount}
                </div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#DCDACF]">
                  VibeShare / Books
                </div>
                <div className="font-display text-2xl font-bold mt-0.5">
                  {vibeCount} / {bookCount}
                </div>
              </div>
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#DCDACF]">
                  KahawaPay Demo
                </div>
                <div className="font-display text-2xl font-bold text-[#FFD100] mt-0.5">
                  KES {ledgerTotalKes.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showWaitlist && <WaitlistForm source="overview" />}

      {/* Filter & Search Toolbar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCDACF] pb-5">
        <div role="group" aria-label="Filter by workflow stage" className="flex flex-wrap items-center gap-2">
          {(["All", "Build", "Connect & Ship", "Grow & Get Paid"] as const).map(
            (stage) => (
              <button
                key={stage}
                onClick={() => setStageFilter(stage)}
                aria-pressed={stageFilter === stage}
                className={`min-h-11 px-3.5 py-2 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 transition-colors whitespace-nowrap ${
                  stageFilter === stage
                    ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                    : "bg-transparent text-[#0A0A0A] border-[#DCDACF] hover:border-[#0A0A0A]"
                }`}
              >
                {stage}
              </button>
            )
          )}
        </div>

        <div role="search" aria-label="Workspace discovery" className="w-full sm:w-72">
          <label htmlFor="workspace-search" className="block mb-1.5 text-xs font-semibold">
            Search workspaces
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="w-4 h-4 text-[#6B6A63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInput}
              id="workspace-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name or task"
              className="w-full min-h-11 pl-9 pr-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px] placeholder:text-[#6B6A63] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0A] focus:bg-[#FFF6C9]/40"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-[#6B6A63]">
          Showing {filteredTools.length} of {JENGA_TOOLS.length} workspaces
        </p>
        {filtersActive && (
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-11 px-4 py-2 text-xs font-mono uppercase tracking-[0.08em] border-2 border-[#0A0A0A] rounded-[6px] hover:bg-[#FFF6C9]"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredTools.length === 0 ? (
        <div className="border-2 border-[#DCDACF] rounded-[8px] p-10 text-center space-y-2">
          <p className="font-semibold">
            {trimmedQuery ? <>No workspaces match “{trimmedQuery}”.</> : "No workspaces in this stage."}
          </p>
          <p className="text-sm text-[#6B6A63]">Try a different task or reset the filters.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className="group relative text-left bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[8px] p-5 hover:bg-[#FFF6C9]/50 transition-colors flex flex-col justify-between gap-5"
            >
              {tool.pro && (
                <span className="absolute -top-2.5 right-4 px-2 py-0.5 bg-[#FFD100] text-[#0A0A0A] border border-[#0A0A0A] rounded-[4px] font-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                  PRO
                </span>
              )}

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-[6px] bg-[#FFF6C9] border border-[#0A0A0A] flex items-center justify-center shrink-0">
                    <ToolMotifIcon id={tool.id} className="w-5 h-5 text-[#0A0A0A]" />
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
                    <span className="text-[#6B6A63] tabular-nums">
                      {tool.index}
                    </span>
                    <span className="text-[#DCDACF]">/</span>
                    <span
                      className={`px-2 py-0.5 rounded-full border border-[#0A0A0A] ${
                        tool.status === "Live"
                          ? "bg-[#0A0A0A] text-[#FFD100]"
                          : tool.status === "Building"
                          ? "bg-[#FFD100] text-[#0A0A0A]"
                          : "bg-transparent text-[#0A0A0A]"
                      }`}
                    >
                      {tool.status}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-[#0A0A0A] group-hover:underline">
                    {tool.name}
                  </h2>
                  <p className="text-xs font-mono text-[#6B6A63] mt-0.5">
                    {tool.tagline} · {tool.stage}
                  </p>
                  <p className="text-sm text-[#6B6A63] leading-relaxed mt-2.5">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#DCDACF] flex items-center justify-between text-xs font-mono uppercase tracking-[0.08em] text-[#0A0A0A]">
                <span>Open Workspace</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
