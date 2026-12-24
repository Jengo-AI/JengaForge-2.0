/* Optional behavior analytics: never loaded by the interactive toolbox. */
(() => {
  const id = document.currentScript?.dataset.clarityProject;
  const publicGuides = new Set([
    "/guides/context-engineering-kenya.html",
    "/guides/youtube-thumbnail-kenya.html",
    "/guides/creator-workflow-stacks-kenya.html",
  ]);
  const productionOrigin = "https://jengaforge-v2-production.web.app";
  function safeLocation() {
    return location.origin === productionOrigin && publicGuides.has(location.pathname) &&
      !location.search && !location.hash;
  }
  // Referrers can contain private information. Accept only an empty referrer or
  // our exact known public pages (without user parameters).
  function safeReferrer() {
    return !document.referrer || document.referrer === productionOrigin + "/" ||
      [...publicGuides].some((path) => document.referrer === productionOrigin + path);
  }
  if (!safeLocation() || !safeReferrer() || !/^[A-Za-z0-9]{5,30}$/.test(id ?? "")) return;
  const panel = document.getElementById("analytics-choice");
  const allow = document.getElementById("analytics-allow");
  const decline = document.getElementById("analytics-decline");
  const status = document.getElementById("analytics-status");
  if (!panel || !allow || !decline || !status) return;
  // A grant is page-scoped and is never persisted. A fresh page always
  // requires a new adult opt-in; withdrawal cannot revive a stale grant.
  const key = "jf2-guide-analytics-withdrawal-v2";
  let enabled = false;
  let channel;
  let lastWithdrawal;
  function consent(analytics) {
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: analytics });
  }
  function stop() {
    status.textContent = "Optional guide analytics are off.";
    if (!enabled) return;
    enabled = false;
    try { consent("denied"); } finally { location.reload(); }
  }
  // Require a functioning shared revocation channel before loading any SDK.
  // Test actual access (privacy mode may expose localStorage but reject writes).
  function checkStorage() {
    try {
      const probe = key + "-probe";
      const value = crypto.randomUUID();
      localStorage.setItem(probe, value);
      if (localStorage.getItem(probe) !== value) return false;
      localStorage.removeItem(probe);
      lastWithdrawal = localStorage.getItem(key);
      return true;
    } catch { return false; }
  }
  function activate() {
    if (!safeLocation() || !safeReferrer()) { stop(); return; }
    if (enabled) return;
    if (!channel || !checkStorage()) {
      status.textContent = "Analytics remain off because privacy controls are unavailable.";
      return;
    }
    window.clarity = window.clarity || function (...args) { (window.clarity.q ||= []).push(args); };
    consent("granted");
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/" + id;
    script.referrerPolicy = "no-referrer";
    document.head.append(script);
    enabled = true;
    status.textContent = "Optional guide analytics are on for this page only.";
  }
  panel.hidden = false;
  status.textContent = "Optional guide analytics are off.";
  try {
    channel = new BroadcastChannel(key);
    channel.addEventListener("message", (event) => {
      if (event.data === "withdraw") stop();
    });
  } catch { /* unavailable: activate remains disabled */ }
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) stop();
  });
  function checkWithdrawal() {
    if (!enabled) return;
    if (!safeLocation() || !safeReferrer()) { stop(); return; }
    try {
      if (localStorage.getItem(key) !== lastWithdrawal) stop();
    } catch { stop(); }
  }
  window.addEventListener("focus", checkWithdrawal);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) stop();
    else checkWithdrawal();
  });
  window.addEventListener("pagehide", (event) => {
    // Revoke before the browser freezes a cached page rather than retaining
    // a grant that could survive restoration.
    if (event.persisted && enabled) {
      try { consent("denied"); } catch { /* pageshow will reload */ }
    }
  });
  window.addEventListener("hashchange", checkWithdrawal);
  window.addEventListener("popstate", checkWithdrawal);
  document.addEventListener("visibilitychange", checkWithdrawal);
  allow.addEventListener("click", activate);
  decline.addEventListener("click", () => {
    // Either channel can carry the revocation if the other fails later.
    try { localStorage.setItem(key, crypto.randomUUID()); } catch { /* broadcast below */ }
    try { channel?.postMessage("withdraw"); } catch { /* storage event above */ }
    stop();
  });
})();
