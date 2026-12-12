import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { resolveFirebaseOptions } from "./firebase-config";

const config = resolveFirebaseOptions(import.meta.env);
export const isProductionRelease = import.meta.env.VITE_FIREBASE_RELEASE === "production";
const app = config ? initializeApp(config) : null;
export const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
export const googleProvider = new GoogleAuthProvider();

export function getDatabase() {
  if (!db) throw new Error("Firebase sync is not configured for this deployment.");
  return db;
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export function handleFirestoreError(error: unknown, operation: OperationType, _path: string | null): never {
  const code = typeof error === "object" && error && "code" in error ? error.code : "unknown";
  console.error("Firestore operation failed", operation, code);
  throw new Error("Could not complete the Firestore operation.");
}
