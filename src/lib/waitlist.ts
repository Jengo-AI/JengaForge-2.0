export const WAITLIST_CONSENT_VERSION = "beta-waitlist-v1";
export const WAITLIST_CONSENT_TEXT =
  "I agree that Jengo AI may store my email to contact me about JengaForge 2.0 beta access. I can ask for deletion at aicreatorske@gmail.com. This is not a payment and does not create a paid account.";

export type WaitlistSource = "overview" | "onboarding";

export interface WaitlistInput {
  email: string;
  name?: string;
  consent: boolean;
  source: WaitlistSource;
}

export interface ParsedWaitlist {
  email: string;
  name: string;
  source: WaitlistSource;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeWaitlistEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function waitlistDocId(email: string): string {
  return normalizeWaitlistEmail(email).replace(/@/g, "_at_").replace(/\./g, "_dot_");
}

export function parseWaitlistInput(input: WaitlistInput):
  | { ok: true; value: ParsedWaitlist }
  | { ok: false; error: string } {
  const email = normalizeWaitlistEmail(input.email);
  const name = (input.name ?? "").trim();
  if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (name.length > 80) {
    return { ok: false, error: "Keep the name under 80 characters." };
  }
  if (!input.consent) {
    return { ok: false, error: "Confirm consent before joining the waitlist." };
  }
  if (input.source !== "overview" && input.source !== "onboarding") {
    return { ok: false, error: "Waitlist source is invalid." };
  }
  const id = waitlistDocId(email);
  if (!/^[a-z0-9_]+$/.test(id) || id.length < 6 || id.length > 180) {
    return { ok: false, error: "Enter a valid email address." };
  }
  return { ok: true, value: { email, name, source: input.source } };
}
