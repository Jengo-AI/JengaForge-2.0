const DAY_MS = 86_400_000;

type Result =
  | { status: 200; uid: string }
  | { status: 401 | 403 | 503; error: string };

type VerifyToken = (token: string) => Promise<{ uid: string; email_verified?: boolean }>;

export async function authorizeAi(
  authorization: string | undefined,
  enabled: boolean,
  verify: VerifyToken,
): Promise<Result> {
  if (!enabled) return { status: 503, error: "Hosted AI is disabled for this preview." };
  const token = authorization?.length && authorization.length <= 8192
    ? /^Bearer ([^\s,]+)$/i.exec(authorization)?.[1]
    : undefined;
  if (!token) return { status: 401, error: "Sign in to use hosted AI." };
  try {
    const identity = await verify(token);
    if (!identity.uid || identity.email_verified !== true) {
      return { status: 403, error: "A verified account is required for hosted AI." };
    }
    return { status: 200, uid: identity.uid };
  } catch {
    return { status: 401, error: "Your sign-in could not be verified. Sign in again." };
  }
}

// Per-process preview budgets. A distributed deployment needs shared counters.
export function createDailyQuota(perUser: number, global: number) {
  const used = new Map<string, number>();
  let day = -1;
  let total = 0;
  return (uid: string, now = Date.now()) => {
    const currentDay = Math.floor(now / DAY_MS);
    if (currentDay !== day) {
      day = currentDay;
      total = 0;
      used.clear();
    }
    const count = used.get(uid) ?? 0;
    if (count >= perUser || total >= global) {
      return Math.ceil(((day + 1) * DAY_MS - now) / 1000);
    }
    used.set(uid, count + 1);
    total++;
    return 0;
  };
}
