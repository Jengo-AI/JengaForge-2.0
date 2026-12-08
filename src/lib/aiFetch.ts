import { auth } from "./firebase";

export async function aiFetch(path: `/api/ai/${string}`, init: RequestInit) {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in to use hosted AI.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
  return fetch(path, { ...init, headers, redirect: "error" });
}
