export type CommunityMutation = () => Promise<boolean>;
export type CommunityMutationResult = "saved" | "not-saved" | "failed" | "busy";

export function createCommunityMutationGate() {
  let pending = false;
  return async (action: CommunityMutation): Promise<CommunityMutationResult> => {
    if (pending) return "busy";
    pending = true;
    try {
      return (await action()) === true ? "saved" : "not-saved";
    } catch {
      return "failed";
    } finally {
      pending = false;
    }
  };
}

export function isPublicDemoUrl(value: string): boolean {
  if (!/^https:\/\//i.test(value) || value.length > 250) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname && !url.username && !url.password);
  } catch {
    return false;
  }
}
