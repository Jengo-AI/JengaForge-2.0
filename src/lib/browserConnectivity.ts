export type BrowserConnectivity = "online" | "offline" | "unknown";

export function readBrowserConnectivity(
  browser: Pick<Navigator, "onLine"> | undefined,
): BrowserConnectivity {
  if (typeof browser?.onLine !== "boolean") return "unknown";
  return browser.onLine ? "online" : "offline";
}

export function subscribeToBrowserConnectivity(
  target: Pick<EventTarget, "addEventListener" | "removeEventListener"> | undefined,
  onChange: () => void,
): () => void {
  target?.addEventListener("online", onChange);
  target?.addEventListener("offline", onChange);
  return () => {
    target?.removeEventListener("online", onChange);
    target?.removeEventListener("offline", onChange);
  };
}
