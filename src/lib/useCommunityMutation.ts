import { useRef, useState } from "react";
import { createCommunityMutationGate, type CommunityMutation } from "./communityMutation";

export function useCommunityMutation() {
  const gate = useRef(createCommunityMutationGate());
  const active = useRef(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function save(key: string, action: CommunityMutation) {
    if (active.current) return false;
    active.current = true;
    setPending(key);
    setError("");
    try {
      const result = await gate.current(action);
      if (result === "failed") setError("The change wasn’t confirmed. Check your connection and try again.");
      if (result === "not-saved") setError("No change was saved. Check your account and the item, then try again.");
      return result === "saved";
    } finally {
      active.current = false;
      setPending(null);
    }
  }

  return { pending, error, setError, save };
}
