import { useSyncExternalStore } from "react";
import {
  readBrowserConnectivity,
  subscribeToBrowserConnectivity,
  type BrowserConnectivity,
} from "../lib/browserConnectivity";

const subscribe = (onChange: () => void) =>
  subscribeToBrowserConnectivity(typeof window === "undefined" ? undefined : window, onChange);

const snapshot = () =>
  readBrowserConnectivity(typeof navigator === "undefined" ? undefined : navigator);

const serverSnapshot = (): BrowserConnectivity => "unknown";

export function BrowserOfflineNotice() {
  const state = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  return (
    <div role="status">
      {state === "offline" && (
        <p className="border-b border-black bg-[#FFF6C9] px-4 py-2 text-sm text-[#0A0A0A]">
          Your browser reports that it’s offline. Features that need a connection may not work.
        </p>
      )}
    </div>
  );
}
