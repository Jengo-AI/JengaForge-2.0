import { auth } from "./firebase";
import { HOSTED_AI_OFF, hostedAiAvailable } from "./hostedAi";

export async function aiFetch(path: `/api/ai/${string}`, init: RequestInit) {
  if (!(await hostedAiAvailable())) throw new Error(HOSTED_AI_OFF);
  if (!auth) throw new Error("Hosted AI is disabled on this preview.");
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in to use hosted AI.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
  const response = await fetch(path, { ...init, headers, redirect: "error" });
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) throw new Error(HOSTED_AI_OFF);
  return response;
}
