export const ONBOARDING_STORAGE_KEY = "jf2-onboarding-v1";

export function hasCompletedOnboarding(
  storage: Pick<Storage, "getItem"> | null | undefined,
): boolean {
  try {
    return storage?.getItem(ONBOARDING_STORAGE_KEY) === "done";
  } catch {
    return false;
  }
}

export function markOnboardingComplete(
  storage: Pick<Storage, "setItem"> | null | undefined,
): void {
  try {
    storage?.setItem(ONBOARDING_STORAGE_KEY, "done");
  } catch {
    // Private mode or blocked storage should not trap the visitor.
  }
}
