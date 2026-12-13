import type { FirebaseOptions } from "firebase/app";

export function resolveFirebaseOptions(env: Record<string, string | undefined>): FirebaseOptions | null {
  const projectId = env.VITE_FIREBASE_PROJECT_ID?.trim();
  const authDomain = env.VITE_FIREBASE_AUTH_DOMAIN?.trim();
  const apiKey = env.VITE_FIREBASE_API_KEY?.trim();
  const appId = env.VITE_FIREBASE_APP_ID?.trim();
  const release = env.VITE_FIREBASE_RELEASE;
  const expected = release === "production" ? "jengaforge-v2-production" : "jengaforge-v2-preview";
  if ((release && release !== "production" && release !== "preview")
      || projectId !== expected
      || authDomain !== `${projectId}.firebaseapp.com`
      || !apiKey || !appId) return null;
  return { projectId, authDomain, apiKey, appId };
}
