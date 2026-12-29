export const HOSTED_AI_OFF =
  "Hosted AI is off in this beta. Local workspace tools still work.";

export async function hostedAiAvailable(
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const response = await fetchImpl("/api/health", {
      method: "GET",
      redirect: "error",
      cache: "no-store",
    });
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok || !contentType.includes("application/json")) return false;
    const data = (await response.json()) as { aiConfigured?: unknown };
    return data.aiConfigured === true;
  } catch {
    return false;
  }
}
