import type { FirebaseOptions } from "firebase/app";

export function resolveFirebaseOptions(env: Record<string, string | undefined>): FirebaseOptions | null {
  const projectId = env.VITE_FIREBASE_PROJECT_ID?.trim();
  const authDomain = env.VITE_FIREBASE_AUTH_DOMAIN?.trim();
  const apiKey = env.VITE_FIREBASE_API_KEY?.trim();
  const appId = env.VITE_FIREBASE_APP_ID?.trim();
  // Do not ever attach this preview to either catalog project or the AI Studio applet.
  if (!projectId || !/^jengaforge-v2-[a-z0-9-]+$/.test(projectId)
      || authDomain !== `${projectId}.firebaseapp.com`
      || !apiKey || !appId) return null;
  return { projectId, authDomain, apiKey, appId };
}
