import { buildManualPlan } from "../../lib/suiteGrowthTools";
import { aiFetch } from "../../lib/aiFetch";
import React, { useState } from "react";
import { CheckSquare, Loader2, Play, Square } from "lucide-react";
import { HostedAiNotice } from "../HostedAiNotice";

interface AgentStep {
  title: string;
  toolRecommended: string;
  duration: string;
  deliverable: string;
}

interface AgentPlan {
  planSummary: string;
  steps: AgentStep[];
}

const ROLES = [
  "Product Launch Architect",
  "Creative Campaign Director",
  "Technical Research Synthesizer",
  "Solo Founder Operations Lead",
];

export function BunifuAgent() {
  const [agentRole, setAgentRole] = useState(ROLES[0]);
  const [goal, setGoal] = useState(
    "Launch a paid Nairobi AI Weekend Workshop for 25 builders using PromptSoko, KahawaPay, and PostiFlow within 7 days."
  );
  const [context, setContext] = useState(
    "Ticket price: KES 3,500. Venue: Kilimani studio. Target audience: software engineers and product designers."
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  const [manual, setManual] = useState(false);
  const [doneSteps, setDoneSteps] = useState<number[]>([]);

  const runAgent = async () => {
    setLoading(true);
    setError(null);
    setDoneSteps([]);
    try {
      const res = await aiFetch("/api/ai/bunifu-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentRole, goal, context }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Agent run failed.");
      setManual(false);
      setPlan(data.plan);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to run BunifuAgent."
      );
    } finally {
      setLoading(false);
    }
  };

  const createChecklist = () => {
    const draft = buildManualPlan(agentRole, goal, context);
    if (!draft) return;
    setError(null);
    setDoneSteps([]);
    setManual(true);
    setPlan(draft);
  };

  const toggleStep = (idx: number) => {
    setDoneSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DCDACF] pb-6">
        <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
          09 · Planning Workspace
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
          BunifuAgent
        </h1>
        <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
          Assign an agent mode and objective to break creative or engineering
          work into reviewable steps. This workspace does not execute tasks or contact anyone.
        </p>
      </div>

      <HostedAiNotice />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 border-2 border-[#0A0A0A] rounded-[8px] p-5 bg-[#FAF9F5] space-y-4">
          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Agent Mode
            </label>
            <select
              value={agentRole}
              onChange={(e) => setAgentRole(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Objective
            </label>
            <textarea
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.08em] text-[#6B6A63] mb-1.5">
              Constraints &amp; Context
            </label>
            <textarea
              rows={3}
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>

          <button
            onClick={runAgent}
            disabled={loading}
            className="w-full py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            <span>Build Execution Plan</span>
          </button>
          <button type="button" onClick={createChecklist} disabled={loading || !goal.trim()}
            className="w-full border-2 border-[#DCDACF] rounded-[6px] py-2 text-sm font-semibold disabled:opacity-50">
            Build offline checklist
          </button>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {error && (
            <div className="p-4 border-2 border-[#0A0A0A] bg-[#FFF6C9] rounded-[8px] text-sm">
              {error}
            </div>
          )}

          {!plan ? (
            <div className="border-2 border-[#DCDACF] rounded-[8px] p-10 text-center space-y-2 bg-[#FAF9F5]">
              <div className="font-display text-lg font-bold">
                Agent Queue Empty
              </div>
              <p className="text-sm text-[#6B6A63]">
                Define your objective on the left and click Build Execution Plan
                to generate sequenced steps and draft assets.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#0A0A0A] text-[#FAF9F5]">
                <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] text-[#FFD100]">
                  <span>{manual ? "Offline checklist" : "Planning draft"}</span>
                  <span className="tabular-nums">
                    {doneSteps.length}/{plan.steps.length} Done
                  </span>
                </div>
                <p className="text-sm mt-2 leading-relaxed">
                  {plan.planSummary}
                </p>
              </div>

              {plan.steps.map((step, idx) => {
                const isDone = doneSteps.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`border-2 rounded-[8px] p-5 transition-colors space-y-3 ${
                      isDone
                        ? "bg-[#FFF6C9]/45 border-[#0A0A0A]"
                        : "bg-[#FAF9F5] border-[#0A0A0A]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        onClick={() => toggleStep(idx)}
                        className="flex items-start gap-3 text-left"
                      >
                        <div className="mt-0.5 shrink-0">
                          {isDone ? (
                            <CheckSquare className="w-5 h-5 text-[#0A0A0A]" />
                          ) : (
                            <Square className="w-5 h-5 text-[#6B6A63]" />
                          )}
                        </div>
                        <div>
                          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63]">
                            Step 0{idx + 1} · {step.toolRecommended} ·{" "}
                            {step.duration}
                          </div>
                          <h3
                            className={`font-display text-lg font-bold mt-0.5 ${
                              isDone ? "line-through opacity-70" : ""
                            }`}
                          >
                            {step.title}
                          </h3>
                        </div>
                      </button>
                    </div>

                    <div className="p-3.5 border border-[#DCDACF] rounded-[6px] bg-[#FAF9F5] font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#0A0A0A]">
                      {step.deliverable}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
