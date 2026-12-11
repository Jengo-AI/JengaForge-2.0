import React, { useEffect, useMemo, useState } from "react";
import { ArrowBigUp, MessageSquare, Plus, X } from "lucide-react";
import { useCommunityMutation } from "../../lib/useCommunityMutation";
import { isPublicDemoUrl } from "../../lib/communityMutation";
import { VibeProject } from "../../types/jenga";
import { subscribeVibeComments } from "../../lib/jengaStore";

interface VibeShareKEProps {
  projects: VibeProject[];
  upvotedProjectIds: string[];
  isCloudBacked: boolean;
  onUpvote: (id: string) => Promise<boolean>;
  onAddComment: (id: string, text: string) => Promise<boolean>;
  onPublishProject: (
    project: Omit<VibeProject, "id" | "upvotes" | "createdAt" | "comments">
  ) => Promise<boolean>;
}

const STACKS: Array<"All" | VibeProject["stack"]> = [
  "All",
  "Gemini",
  "Next/Vite",
  "Agents",
  "Hardware",
];

export function VibeShareKE({
  projects,
  upvotedProjectIds,
  isCloudBacked,
  onUpvote,
  onAddComment,
  onPublishProject,
}: VibeShareKEProps) {
  const { pending, error, setError, save } = useCommunityMutation();
  const [stackFilter, setStackFilter] = useState<"All" | VibeProject["stack"]>("All");
  const [showComposer, setShowComposer] = useState(false);
  const [openThreadId, setOpenThreadId] = useState<string | null>(
    projects[0]?.id ?? null
  );
  const [threadComments, setThreadComments] = useState<VibeProject["comments"]>(
    []
  );
  const [commentText, setCommentText] = useState("");

  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [city, setCity] = useState("Nairobi");
  const [stack, setStack] = useState<VibeProject["stack"]>("Gemini");
  const [demoUrl, setDemoUrl] = useState("");
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (!openThreadId || !isCloudBacked) {
      setThreadComments([]);
      return;
    }
    const unsub = subscribeVibeComments(openThreadId, setThreadComments);
    return () => unsub();
  }, [openThreadId, isCloudBacked]);

  const filtered = useMemo(() => {
    return projects.filter(
      (p) => stackFilter === "All" || p.stack === stackFilter
    );
  }, [projects, stackFilter]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || summary.trim().length < 4 || !isPublicDemoUrl(demoUrl.trim())) {
      setError("Add a title (at least 2 characters), a summary (at least 4), and a valid HTTPS demo URL.");
      return;
    }
    const saved = await save("project", () => onPublishProject({
      title: title.trim(),
      creator: creator.trim() || "Kenyan Maker",
      handle: `@${(creator.trim() || "maker").toLowerCase().replace(/\s+/g, "_")}`,
      city: city.trim() || "Nairobi",
      stack,
      summary: summary.trim(),
      demoUrl: demoUrl.trim(),
    }));
    if (!saved) return;
    setTitle("");
    setDemoUrl("");
    setSummary("");
    setShowComposer(false);
  };

  const handleCommentSubmit = async (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (await save(`comment:${id}`, () => onAddComment(id, commentText.trim()))) setCommentText("");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            07 · Community Feed
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            VibeShare KE
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Showroom for vibecoded apps, Kenyan AI tools, and weekend prototypes
            shipped across Nairobi, Eldoret, Mombasa, and Kisumu.
          </p>
        </div>

        <button
          disabled={pending !== null}
          onClick={() => { setError(""); setShowComposer((v) => !v); }}
          className="px-4 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#FFF6C9] whitespace-nowrap shrink-0"
        >
          {showComposer ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showComposer ? "Close" : "Ship a Vibe"}</span>
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {showComposer && (
        <form
          onSubmit={handlePublish}
          className="border-2 border-[#0A0A0A] rounded-[8px] p-6 bg-[#FFF6C9]/40 space-y-4"
        >
          <div className="font-display text-lg font-bold">
            Share a Vibecoded Build
          </div>
          <p className="text-sm text-[#6B6A63]">This listing is visible in the public VibeShare KE feed.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              disabled={pending !== null}
              type="text"
              required
              maxLength={140}
              aria-label="Project name"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project name"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <input
              disabled={pending !== null}
              type="text"
              maxLength={60}
              aria-label="Display name"
              value={creator}
              onChange={(e) => setCreator(e.target.value)}
              placeholder="Your name"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <input
              disabled={pending !== null}
              type="text"
              maxLength={60}
              aria-label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Nairobi)"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <select
              disabled={pending !== null}
              value={stack}
              onChange={(e) => setStack(e.target.value as VibeProject["stack"])}
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option value="Gemini">Gemini</option>
              <option value="Next/Vite">Next/Vite</option>
              <option value="Agents">Agents</option>
              <option value="Hardware">Hardware</option>
            </select>
          </div>
          <input
            disabled={pending !== null}
            type="url"
            required
            maxLength={250}
            aria-label="Public HTTPS demo URL"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            placeholder="Public demo or repo URL (https://…)"
            className="w-full px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
          />
          <textarea
            disabled={pending !== null}
            rows={3}
            required
            maxLength={1000}
            aria-label="Project summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="What does it solve and how did you vibecode it?"
            className="w-full px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pending !== null}
              className="px-5 py-2 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold"
            >
              {pending === "project" ? "Saving…" : "Post to VibeShare KE"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {STACKS.map((s) => (
          <button
            key={s}
            onClick={() => setStackFilter(s)}
            className={`px-3.5 py-1.5 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 whitespace-nowrap ${
              stackFilter === s
                ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                : "border-[#DCDACF] hover:border-[#0A0A0A]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="space-y-4">
        {filtered.map((proj) => {
          const isThreadOpen = openThreadId === proj.id;
          const isUpvoted =
            upvotedProjectIds.includes(proj.id) || Boolean(proj.upvoted);
          const comments =
            isThreadOpen && isCloudBacked ? threadComments : proj.comments;
          return (
            <article
              key={proj.id}
              className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-5 sm:p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-8 space-y-2.5">
                  <div className="font-mono text-xs text-[#6B6A63]">
                    {proj.creator} ({proj.handle}) · {proj.city} · {proj.stack}{" "}
                    · {proj.createdAt}
                  </div>
                  <h2 className="font-display text-2xl font-bold">
                    {proj.title}
                  </h2>
                  <p className="text-[15px] text-[#0A0A0A]/85 leading-relaxed">
                    {proj.summary}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-mono">
                    <span className="px-2.5 py-1 border border-[#0A0A0A] rounded-[4px] bg-[#FFF6C9]">
                      {proj.demoUrl}
                    </span>
                    <button
                      aria-pressed={isUpvoted}
                      disabled={pending !== null || !proj.authorId}
                      onClick={() => void save(`vote:${proj.id}`, () => onUpvote(proj.id))}
                      className={`px-3 py-1 border-2 border-[#0A0A0A] rounded-[6px] inline-flex items-center gap-1.5 tabular-nums font-semibold ${
                        isUpvoted
                          ? "bg-[#FFD100] text-[#0A0A0A]"
                          : "bg-transparent hover:bg-[#FFF6C9]"
                      }`}
                    >
                      <ArrowBigUp className="w-4 h-4" />
                      <span>{pending === `vote:${proj.id}` ? "Saving…" : proj.upvotes}</span>
                    </button>
                    <button
                      onClick={() =>
                        setOpenThreadId(isThreadOpen ? null : proj.id)
                      }
                      className="px-3 py-1 border-2 border-[#DCDACF] hover:border-[#0A0A0A] rounded-[6px] inline-flex items-center gap-1.5 tabular-nums"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Feedback</span>
                    </button>
                  </div>
                </div>

                {proj.image && (
                  <div className="md:col-span-4 aspect-[4/3] rounded-[6px] border-2 border-[#0A0A0A] overflow-hidden bg-[#DCDACF]/30">
                    <img
                      src={proj.image}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {isThreadOpen && (
                <div className="pt-4 border-t border-[#DCDACF] space-y-3">
                  {comments.length > 0 ? (
                    <div className="space-y-2">
                      {comments.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 bg-[#FFF6C9]/40 border border-[#DCDACF] rounded-[6px] text-sm"
                        >
                          <span className="font-semibold">{c.author}</span>{" "}
                          <span className="font-mono text-xs text-[#6B6A63]">
                            · {c.time}
                          </span>
                          <p className="mt-1">{c.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B6A63] font-mono">
                      {proj.authorId ? "No feedback yet." : "Feedback is disabled for this example."}
                    </p>
                  )}

                  {proj.authorId && (
                  <form
                    onSubmit={(e) => handleCommentSubmit(proj.id, e)}
                    className="flex gap-2"
                  >
                    <input
                      disabled={pending !== null}
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      maxLength={1000}
                      aria-label="Public feedback"
                      placeholder="Add public feedback..."
                      className="flex-1 px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
                    />
                    <button
                      type="submit"
                      disabled={pending !== null}
                      className="px-4 py-2 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-xs font-mono uppercase tracking-[0.08em]"
                    >
                      {pending === `comment:${proj.id}` ? "Saving…" : "Reply"}
                    </button>
                  </form>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
