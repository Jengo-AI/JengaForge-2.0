import React, { useState } from "react";
import { LogIn, LogOut, Menu, X } from "lucide-react";
import { CreatorStage, ToolId } from "../types/jenga";
import { JENGA_TOOLS } from "../data/seedData";
import { ToolMotifIcon } from "./JengoIcons";
import { useFirebaseAuth } from "../contexts/FirebaseContext";

interface ShellLayoutProps {
  activeTool: ToolId;
  onSelectTool: (id: ToolId) => void;
  ownedSkillsCount: number;
  ledgerTotalKes: number;
  children: React.ReactNode;
}

const STAGES: CreatorStage[] = ["Build", "Connect & Ship", "Grow & Get Paid"];

export function ShellLayout({
  activeTool,
  onSelectTool,
  ownedSkillsCount,
  ledgerTotalKes,
  children,
}: ShellLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { user, isSigningIn, syncAvailable, authError, signInWithGoogle, signOutUser, clearAuthError } =
    useFirebaseAuth();

  const workspaceCountLabel = `All ${JENGA_TOOLS.length} workspaces`;
  const currentToolMeta = JENGA_TOOLS.find((t) => t.id === activeTool);

  const handleNavClick = (id: ToolId) => {
    onSelectTool(id);
    setMobileNavOpen(false);
  };

  const renderNavList = () => (
    <div className="flex flex-col h-full bg-[#FAF9F5] text-[#0A0A0A]">
      {/* Wordmark */}
      <div className="px-5 pt-5 pb-4 border-b border-[#DCDACF]">
        <button
          onClick={() => handleNavClick("overview")}
          className="text-left focus-visible:outline-2 focus-visible:outline-[#0A0A0A] rounded"
        >
          <div className="font-display text-2xl font-bold tracking-tight text-[#0A0A0A]">
            Jengo<span className="text-[#FFD100]">.</span>AI
          </div>
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B6A63] mt-0.5">
            JengaForge Toolbox
          </div>
        </button>
      </div>

      {/* Signature 6px Hazard Stripe Marker */}
      <div className="h-1.5 w-full jengo-hazard-stripe shrink-0" />

      {/* Nav Items */}
      <nav aria-label="Workspaces" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <button
            onClick={() => handleNavClick("overview")}
            aria-current={activeTool === "overview" ? "page" : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-sm font-medium transition-colors whitespace-nowrap ${
              activeTool === "overview"
                ? "bg-[#0A0A0A] text-[#FFD100]"
                : "text-[#0A0A0A] hover:bg-[#FFF6C9]"
            }`}
          >
            <ToolMotifIcon id="overview" className="w-4 h-4 shrink-0" />
            <span>Suite Overview</span>
            <span className="ml-auto font-mono text-[11px] tabular-nums opacity-80">
              {JENGA_TOOLS.length}
            </span>
          </button>
        </div>

        {STAGES.map((stage) => {
          const items = JENGA_TOOLS.filter((t) => t.stage === stage);
          return (
            <div key={stage}>
              <div className="px-3 mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B6A63]">
                {stage}
              </div>
              <div className="space-y-1">
                {items.map((tool) => {
                  const isActive = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => handleNavClick(tool.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm transition-colors text-left ${
                        isActive
                          ? "bg-[#FFD100] text-[#0A0A0A] font-semibold border-2 border-[#0A0A0A]"
                          : "text-[#0A0A0A] hover:bg-[#FFF6C9] border-2 border-transparent"
                      }`}
                    >
                      <ToolMotifIcon id={tool.id} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tool.name}</span>
                      <span className="ml-auto font-mono text-[10px] text-[#6B6A63] tabular-nums shrink-0">
                        {tool.index}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Workspace Summary & Account */}
      <div className="p-4 border-t border-[#DCDACF] bg-[#FAF9F5] space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono text-[#6B6A63] tabular-nums">
            <span>Skills Owned</span>
            <span className="text-[#0A0A0A] font-medium">{ownedSkillsCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-[#6B6A63] tabular-nums">
            <span>KahawaPay Demo</span>
            <span className="text-[#0A0A0A] font-medium">
              KES {ledgerTotalKes.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-[#DCDACF]">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">
                  {user.displayName || "Builder"}
                </div>
                <div className="font-mono text-[10px] text-[#6B6A63] truncate">
                  {user.email}
                </div>
              </div>
              <button
                onClick={() => void signOutUser()}
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 border border-[#0A0A0A] rounded-[6px] hover:bg-[#FFF6C9] shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => void signInWithGoogle()}
              disabled={isSigningIn || !syncAvailable}
              className="w-full py-2 px-3 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase tracking-[0.06em] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{!syncAvailable ? "Local demo · Sync off" : isSigningIn ? "Signing in..." : "Sign in to Sync"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F5] text-[#0A0A0A]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-[#DCDACF] sticky top-0 h-screen">
        {renderNavList()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0A0A0A]/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full border-r-2 border-[#0A0A0A] bg-[#FAF9F5]">
            <button
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-4 p-1.5 border-2 border-[#0A0A0A] rounded-[6px] bg-[#FAF9F5]"
            >
              <X className="w-4 h-4" />
            </button>
            {renderNavList()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: 3 zones */}
        <header className="sticky top-0 z-30 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#DCDACF] px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line breadcrumb/brand */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 border-2 border-[#0A0A0A] rounded-[6px] bg-[#FAF9F5] shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm whitespace-nowrap truncate">
              <button
                onClick={() => onSelectTool("overview")}
                className="font-display font-bold text-[#0A0A0A] hover:underline shrink-0"
              >
                JengaForge
              </button>
              <span className="text-[#6B6A63]" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-[#6B6A63] truncate">
                {currentToolMeta ? currentToolMeta.name : workspaceCountLabel}
              </span>
            </div>
          </div>

          {/* Zone 2: 4 concise single-line links */}
          <nav aria-label="Workspace shortcuts" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B6A63]">
            <button
              onClick={() => onSelectTool("jengaprompts")}
              className="hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
            >
              Prompts
            </button>
            <button
              onClick={() => onSelectTool("jengaui")}
              className="hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
            >
              UI Studio
            </button>
            <button
              onClick={() => onSelectTool("bunifuagent")}
              className="hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
            >
              Agent
            </button>
            <button
              onClick={() => onSelectTool("kahawapay")}
              className="hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0"
            >
              Payouts
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              onClick={() =>
                onSelectTool(activeTool === "overview" ? "jengaprompts" : "overview")
              }
              className="px-4 py-2 text-xs font-mono uppercase tracking-[0.08em] font-medium bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] hover:bg-[#FFF6C9] transition-colors whitespace-nowrap shrink-0"
            >
              {activeTool === "overview" ? "Open JengaPrompts" : workspaceCountLabel}
            </button>
          </div>
        </header>

        {/* Auth Error Notice (if popup fails) */}
        {authError && (
          <div className="mx-4 sm:mx-8 mt-4 p-3 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[6px] flex items-center justify-between gap-4 text-xs font-mono">
            <span>{authError}</span>
            <button onClick={clearAuthError} className="underline shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* Workspace Content */}
        <main className="flex-1 px-4 sm:px-8 py-8 max-w-[1240px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
