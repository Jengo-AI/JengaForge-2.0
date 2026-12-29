import React, { useEffect } from "react";
import { WaitlistForm } from "./WaitlistForm";

interface OnboardingPanelProps {
  onDismiss: () => void;
  onOpenContext: () => void;
}

export function OnboardingPanel({ onDismiss, onOpenContext }: OnboardingPanelProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDismiss]);

  return (
    <div className="fixed inset-0 z-40 bg-[#0A0A0A]/50 flex items-end sm:items-center justify-center p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="w-full max-w-2xl max-h-[90vh] overflow-auto border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5]"
      >
        <div className="h-2 w-full jengo-hazard-stripe" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B6A63]">Public beta</div>
          <h2 id="onboarding-title" className="font-display text-2xl sm:text-3xl font-bold">
            Start with the local toolbox
          </h2>
          <ol className="space-y-2 text-sm text-[#0A0A0A] list-decimal pl-5">
            <li>Browse every workspace without an account. Community, analytics and checkout screens are demos.</li>
            <li>Sign in with a verified Google account to save private JengaContext blocks.</li>
            <li>KahawaPay and PromptSoko never collect money in this release. Simulated amounts are previews only.</li>
            <li>Hosted AI is off until a separately verified server is enabled.</li>
          </ol>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenContext}
              className="px-4 py-2 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold"
            >
              Open JengaContext
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="px-4 py-2 bg-transparent text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold"
            >
              Explore the toolbox
            </button>
          </div>
          <WaitlistForm source="onboarding" compact />
        </div>
      </section>
    </div>
  );
}
