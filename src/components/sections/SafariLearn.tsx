import { aiFetch } from "../../lib/aiFetch";
import React, { useMemo, useState } from "react";
import { CheckCircle2, Circle, Loader2, Send } from "lucide-react";
import { SAFARI_LESSONS } from "../../data/seedData";
import { SafariLesson } from "../../types/jenga";
import { HostedAiNotice } from "../HostedAiNotice";

interface SafariLearnProps {
  completedIds: string[];
  onToggleComplete: (id: string) => void;
}

export function SafariLearn({
  completedIds,
  onToggleComplete,
}: SafariLearnProps) {
  const [track, setTrack] = useState<"All" | SafariLesson["track"]>("All");
  const [activeId, setActiveId] = useState<string>(SAFARI_LESSONS[0].id);
  const [tutorQuestion, setTutorQuestion] = useState("");
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const visibleLessons = useMemo(() => {
    return SAFARI_LESSONS.filter(
      (l) => track === "All" || l.track === track
    );
  }, [track]);

  const activeLesson =
    SAFARI_LESSONS.find((l) => l.id === activeId) ?? SAFARI_LESSONS[0];

  const progressPct = Math.round(
    (completedIds.length / SAFARI_LESSONS.length) * 100
  );

  const askTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorQuestion.trim()) return;
    setLoading(true);
    setTutorError(null);
    try {
      const res = await aiFetch("/api/ai/safari-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonTitle: activeLesson.title,
          level: activeLesson.track,
          question: tutorQuestion,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tutor request failed.");
      setTutorReply(data.answer);
    } catch (err) {
      setTutorError(
        err instanceof Error ? err.message : "Failed to reach Safari Tutor."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Progress */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            02 · Learning Curriculum
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            SafariLearn
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Structured AI engineering path from Beginner fundamentals to Pro
            tool-using agents. The tutor uses hosted AI when it is enabled.
          </p>
        </div>

        <div className="w-full md:w-72 border-2 border-[#0A0A0A] rounded-[8px] p-4 bg-[#FAF9F5]">
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em] tabular-nums">
            <span>Track Progress</span>
            <span className="font-bold">
              {completedIds.length}/{SAFARI_LESSONS.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-2.5 h-3 w-full border border-[#0A0A0A] rounded-[4px] bg-[#FAF9F5] overflow-hidden">
            <div
              className="h-full jengo-hazard-stripe-sm transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <HostedAiNotice />

      {/* Track Filter */}
      <div className="flex flex-wrap gap-2">
        {(["All", "Beginner", "Intermediate", "Pro"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTrack(t)}
            className={`px-3.5 py-1.5 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 transition-colors whitespace-nowrap ${
              track === t
                ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                : "bg-transparent text-[#0A0A0A] border-[#DCDACF] hover:border-[#0A0A0A]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Curriculum + Active Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          {visibleLessons.map((lesson) => {
            const isSelected = activeLesson.id === lesson.id;
            const isDone = completedIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                onClick={() => {
                  setActiveId(lesson.id);
                  setTutorReply(null);
                  setTutorError(null);
                }}
                className={`w-full text-left p-4 rounded-[8px] border-2 transition-colors flex items-start gap-3 ${
                  isSelected
                    ? "bg-[#FFF6C9] border-[#0A0A0A]"
                    : "bg-[#FAF9F5] border-[#DCDACF] hover:border-[#0A0A0A]"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-[#0A0A0A]" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#6B6A63]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6A63] tabular-nums">
                    {lesson.number} · {lesson.track} · {lesson.duration}
                  </div>
                  <div className="font-display font-bold text-base text-[#0A0A0A] mt-0.5">
                    {lesson.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Lesson & AI Tutor */}
        <div className="lg:col-span-7 border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCDACF] pb-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.1em] text-[#6B6A63]">
                Module {activeLesson.number} · {activeLesson.track} ·{" "}
                {activeLesson.duration}
              </div>
              <h2 className="font-display text-2xl font-bold mt-1">
                {activeLesson.title}
              </h2>
            </div>
            <button
              onClick={() => onToggleComplete(activeLesson.id)}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 border-[#0A0A0A] whitespace-nowrap ${
                completedIds.includes(activeLesson.id)
                  ? "bg-[#0A0A0A] text-[#FFD100]"
                  : "bg-[#FFD100] text-[#0A0A0A]"
              }`}
            >
              {completedIds.includes(activeLesson.id)
                ? "Completed"
                : "Mark Complete"}
            </button>
          </div>

          <p className="text-[15px] leading-relaxed text-[#0A0A0A]">
            {activeLesson.summary}
          </p>

          <div className="space-y-2.5">
            <h3 className="font-mono text-xs uppercase tracking-[0.1em] text-[#6B6A63]">
              Core Principles
            </h3>
            <ul className="space-y-2">
              {activeLesson.keyTakeaways.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-[#0A0A0A] leading-relaxed"
                >
                  <span className="font-mono text-xs font-bold bg-[#FFD100] border border-[#0A0A0A] px-1.5 py-0.5 rounded-[4px] shrink-0 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 border-2 border-[#0A0A0A] rounded-[6px] bg-[#FFF6C9]/40 space-y-2">
            <div className="font-mono text-xs uppercase tracking-[0.08em] text-[#0A0A0A] font-semibold">
              Field Drill
            </div>
            <p className="text-sm text-[#0A0A0A]">{activeLesson.practicePrompt}</p>
          </div>

          {/* Ask Safari Tutor */}
          <form onSubmit={askTutor} className="space-y-3 pt-2 border-t border-[#DCDACF]">
            <label className="block font-mono text-xs uppercase tracking-[0.1em] text-[#6B6A63]">
              Ask SafariLearn Tutor or Submit Your Drill
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tutorQuestion}
                onChange={(e) => setTutorQuestion(e.target.value)}
                placeholder="Ask a question or paste your practice attempt..."
                className="flex-1 px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px] placeholder:text-[#6B6A63]"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#FFF6C9] disabled:opacity-60 whitespace-nowrap"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Ask Tutor</span>
              </button>
            </div>

            {tutorError && (
              <div className="p-3 border-2 border-[#0A0A0A] bg-[#FFF6C9] text-sm text-[#0A0A0A] rounded-[6px]">
                {tutorError}
              </div>
            )}

            {tutorReply && (
              <div className="p-4 border-2 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAF9F5] rounded-[6px] text-sm leading-relaxed whitespace-pre-wrap">
                {tutorReply}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
