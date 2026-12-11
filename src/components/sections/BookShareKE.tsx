import React, { useMemo, useState } from "react";
import { BookOpen, MapPin, Plus, X } from "lucide-react";
import { useCommunityMutation } from "../../lib/useCommunityMutation";
import { PhysicalBook } from "../../types/jenga";

interface BookShareKEProps {
  books: PhysicalBook[];
  currentUserId?: string;
  onToggleBorrow: (id: string, borrowerName: string) => Promise<boolean>;
  onAddBook: (book: Omit<PhysicalBook, "id" | "available">) => Promise<boolean>;
}

const HUBS: Array<"All" | PhysicalBook["hub"]> = [
  "All",
  "Nairobi · Kilimani",
  "Nairobi · Westlands",
  "Nairobi · CBD",
  "Mombasa",
  "Kisumu",
];

export function BookShareKE({
  books,
  currentUserId,
  onToggleBorrow,
  onAddBook,
}: BookShareKEProps) {
  const { pending, error, setError, save } = useCommunityMutation();
  const [hub, setHub] = useState<"All" | PhysicalBook["hub"]>("All");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [borrowerInput, setBorrowerInput] = useState("");

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] =
    useState<PhysicalBook["category"]>("AI & Systems");
  const [owner, setOwner] = useState("");
  const [newHub, setNewHub] = useState<PhysicalBook["hub"]>("Nairobi · Kilimani");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    return books.filter((b) => {
      const hubMatch = hub === "All" || b.hub === hub;
      const availMatch = !onlyAvailable || b.available;
      return hubMatch && availMatch;
    });
  }, [books, hub, onlyAvailable]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;
    const saved = await save("book", () => onAddBook({
      title: title.trim(),
      author: author.trim(),
      category,
      owner: owner.trim(),
      hub: newHub,
      condition: "Good",
      notes: notes.trim(),
    }));
    if (!saved) return;
    setTitle("");
    setAuthor("");
    setNotes("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCDACF] pb-6">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#6B6A63]">
            08 · Physical Book Exchange
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            BookShare KE
          </h1>
          <p className="text-[15px] text-[#6B6A63] mt-1 max-w-2xl">
            Circulate physical engineering, design, and literary hardcovers
            across Kenyan neighborhood meetup hubs.
          </p>
        </div>

        <button
          disabled={pending !== null}
          onClick={() => { setError(""); setShowAdd((v) => !v); }}
          className="px-4 py-2.5 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#FFF6C9] whitespace-nowrap shrink-0"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAdd ? "Close Form" : "List Physical Book"}</span>
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="border-2 border-[#0A0A0A] rounded-[8px] p-6 bg-[#FFF6C9]/40 space-y-4"
        >
          <div className="font-display text-lg font-bold">
            Add Hardcover / Paperback to Shelf
          </div>
          <p className="text-sm text-[#6B6A63]">This listing is public. Use a meetup hub instead of a private address.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              disabled={pending !== null}
              type="text"
              required
              maxLength={160}
              aria-label="Book title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Book title"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <input
              disabled={pending !== null}
              type="text"
              required
              maxLength={100}
              aria-label="Author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <select
              disabled={pending !== null}
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as PhysicalBook["category"])
              }
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            >
              <option value="AI & Systems">AI &amp; Systems</option>
              <option value="Design">Design</option>
              <option value="Business">Business</option>
              <option value="Fiction">Fiction</option>
            </select>
            <select
              disabled={pending !== null}
              value={newHub}
              onChange={(e) =>
                setNewHub(e.target.value as PhysicalBook["hub"])
              }
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            >
              {HUBS.filter((h) => h !== "All").map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              disabled={pending !== null}
              type="text"
              maxLength={80}
              aria-label="Public display name"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Owner name"
              className="px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
            <input
              disabled={pending !== null}
              type="text"
              maxLength={500}
              aria-label="Public swap note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pickup landmark or swap note"
              className="sm:col-span-2 px-3 py-2 text-sm bg-[#FAF9F5] border-2 border-[#0A0A0A] rounded-[6px]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pending !== null}
              className="px-5 py-2 bg-[#0A0A0A] text-[#FFD100] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold"
            >
              {pending === "book" ? "Saving…" : "Publish Book"}
            </button>
          </div>
        </form>
      )}

      {/* Hub Filter & Borrower Name */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {HUBS.map((h) => (
            <button
              key={h}
              onClick={() => setHub(h)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-[0.08em] rounded-[6px] border-2 whitespace-nowrap ${
                hub === h
                  ? "bg-[#0A0A0A] text-[#FFD100] border-[#0A0A0A]"
                  : "border-[#DCDACF] hover:border-[#0A0A0A]"
              }`}
            >
              {h}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-mono uppercase cursor-pointer">
            <input
              disabled={pending !== null}
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#0A0A0A]"
            />
            <span>Available Only</span>
          </label>
          <input
              disabled={pending !== null}
            type="text"
            maxLength={80}
            aria-label="Public borrower name"
            value={borrowerInput}
            onChange={(e) => setBorrowerInput(e.target.value)}
            placeholder="Your borrower name"
            className="px-3 py-1.5 text-xs bg-transparent border-2 border-[#0A0A0A] rounded-[6px] w-44"
          />
        </div>
      </div>

      {/* Book Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((book) => {
          const canReturn =
            !book.available &&
            (!book.borrowerId ||
              book.borrowerId === currentUserId ||
              book.ownerId === currentUserId);
          return (
            <div
              key={book.id}
              className="border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {book.coverImage && (
                  <div className="aspect-[4/3] w-full rounded-[6px] border border-[#0A0A0A] overflow-hidden bg-[#DCDACF]/30">
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em]">
                  <span className="text-[#6B6A63]">
                    {book.category} · {book.condition}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full border border-[#0A0A0A] ${
                      book.available
                        ? "bg-[#FFD100] text-[#0A0A0A]"
                        : "bg-[#0A0A0A] text-[#FAF9F5]"
                    }`}
                  >
                    {book.available ? "Available" : "Checked Out"}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold leading-snug">
                    {book.title}
                  </h3>
                  <div className="text-sm text-[#6B6A63] mt-0.5">
                    by {book.author}
                  </div>
                </div>

                <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
                  {book.notes}
                </p>
              </div>

              <div className="pt-3 border-t border-[#DCDACF] space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-[#6B6A63]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {book.hub}
                  </span>
                  <span>Owner: {book.owner}</span>
                </div>

                <button
                  disabled={pending !== null || !book.ownerId || (!book.available && !canReturn)}
                  onClick={() => void save(book.id, () => onToggleBorrow(book.id, borrowerInput.trim()))}
                  className={`w-full py-2 text-xs font-mono uppercase tracking-[0.08em] font-semibold border-2 border-[#0A0A0A] rounded-[6px] inline-flex items-center justify-center gap-2 disabled:opacity-50 ${
                    book.available
                      ? "bg-[#FFD100] text-[#0A0A0A] hover:bg-[#FFF6C9]"
                      : "bg-transparent text-[#0A0A0A] hover:bg-[#FFF6C9]"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    {pending === book.id
                      ? "Saving…"
                      : !book.ownerId
                      ? "Example listing"
                      : book.available
                      ? "Request Physical Swap"
                      : canReturn
                      ? `Return (${book.borrower || "Checked Out"})`
                      : `With ${book.borrower || "Borrower"}`}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
