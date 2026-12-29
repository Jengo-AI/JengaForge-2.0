import React, { useState } from "react";
import { getDatabase } from "../lib/firebase";
import {
  parseWaitlistInput,
  WAITLIST_CONSENT_TEXT,
  WAITLIST_CONSENT_VERSION,
  waitlistDocId,
  type WaitlistSource,
} from "../lib/waitlist";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

interface WaitlistFormProps {
  source: WaitlistSource;
  compact?: boolean;
}

export function WaitlistForm({ source, compact = false }: WaitlistFormProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    const parsed = parseWaitlistInput({ email, name, consent, source });
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setSaving(true);
    try {
      const db = getDatabase();
      await setDoc(doc(db, "waitlist_signups", waitlistDocId(parsed.value.email)), {
        email: parsed.value.email,
        ...(parsed.value.name ? { name: parsed.value.name } : {}),
        consent: true,
        consentVersion: WAITLIST_CONSENT_VERSION,
        source: parsed.value.source,
        createdAt: serverTimestamp(),
      });
      setStatus("You are on the waitlist. We will only use this email for beta access.");
      setEmail("");
      setName("");
      setConsent(false);
    } catch (err) {
      const code = typeof err === "object" && err && "code" in err ? String(err.code) : "";
      if (code === "permission-denied") {
        setError("Could not save this signup. This email may already be on the waitlist, or waitlist rules are not deployed yet.");
      } else if (err instanceof Error && err.message.includes("not configured")) {
        setError("Waitlist storage is not configured on this deployment.");
      } else {
        setError("Could not save this signup. Check your connection and retry.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className={`border-2 border-[#0A0A0A] rounded-[8px] bg-[#FAF9F5] ${compact ? "p-4" : "p-5"} space-y-3`}>
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B6A63]">Early access</div>
        <h2 className="font-display text-xl font-bold mt-1">Join the JengaForge 2.0 waitlist</h2>
        <p className="text-sm text-[#6B6A63] mt-1">
          Request beta access. No payment is collected. Hosted AI and live checkout stay off.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="text-sm font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError(null);
              setStatus(null);
            }}
            autoComplete="email"
            className="mt-1 w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
          />
        </label>
        <label className="text-sm font-semibold">
          Name <span className="font-normal text-[#6B6A63]">(optional)</span>
          <input
            type="text"
            value={name}
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className="mt-1 w-full px-3 py-2 text-sm bg-transparent border-2 border-[#0A0A0A] rounded-[6px]"
          />
        </label>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => {
            setConsent(event.target.checked);
            setError(null);
            setStatus(null);
          }}
          className="mt-1"
        />
        <span>
          {WAITLIST_CONSENT_TEXT}{" "}
          <a href="/privacy.html" className="underline">Privacy</a>
        </span>
      </label>
      <button
        type="submit"
        disabled={saving}
        className="px-4 py-2 bg-[#FFD100] text-[#0A0A0A] border-2 border-[#0A0A0A] rounded-[6px] text-sm font-semibold disabled:opacity-60"
      >
        {saving ? "Saving…" : "Join waitlist"}
      </button>
      {status && <p role="status" className="text-sm">{status}</p>}
      {error && <p role="alert" className="text-sm">{error}</p>}
    </form>
  );
}
