import { doc, serverTimestamp, setDoc, updateDoc, type Firestore } from "firebase/firestore";
import type { ContextBlock } from "../types/jenga";

// Keep aligned with validBlock in both preview and production Firestore rules.
export const CLOUD_CONTEXT_CONTENT_LIMIT = 4_000;

export async function createCloudContextBlock(db: Firestore, uid: string, block: ContextBlock): Promise<void> {
  if (!block.content.trim() || block.content.length > CLOUD_CONTEXT_CONTENT_LIMIT) {
    throw new Error("Cloud blocks need content of up to 4,000 characters.");
  }
  await setDoc(doc(db, "users", uid, "context_blocks", block.id), {
    uid,
    title: block.title,
    kind: block.kind,
    weight: block.weight,
    enabled: block.enabled,
    content: block.content,
    order: block.order ?? 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function setCloudContextBlockEnabled(db: Firestore, uid: string, id: string, enabled: boolean): Promise<void> {
  // Do not overwrite newer content or ordering from another tab.
  await updateDoc(doc(db, "users", uid, "context_blocks", id), {
    enabled,
    updatedAt: serverTimestamp(),
  });
}
