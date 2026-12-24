/* Optional behavior analytics: never loaded by the interactive toolbox. */
(() => {
  const id = document.currentScript?.dataset.clarityProject;
  const publicGuides = new Set([
    "/guides/context-engineering-kenya.html",
    "/guides/youtube-thumbnail-kenya.html",
    "/guides/creator-workflow-stacks-kenya.html",
  ]);
  const productionOrigin = "https://jengaforge-v2-production.web.app";
  if (location.origin !== productionOrigin || !publicGuides.has(location.pathname) ||
      location.search || location.hash || !/^[A-Za-z0-9]{5,30}$/.test(id ?? "")) return;
  // Referrers can contain private information. Accept only an empty referrer or
  // our exact known public pages (without user parameters).
  if (document.referrer && document.referrer !== productionOrigin + "/" &&
      ![...publicGuides].some((path) => document.referrer === productionOrigin + path)) return;
  const panel = document.getElementById("analytics-choice");
  const allow = document.getElementById("analytics-allow");
  const decline = document.getElementById("analytics-decline");
  const status = document.getElementById("analytics-status");
  if (!panel || !allow || !decline || !status) return;
  const key = "jf2-guide-analytics-v1";
  let enabled = false;
  function consent(analytics) {
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: analytics });
  }
  function store(value) { try { sessionStorage.setItem(key, value); } catch { /* no stored consent */ } }
  function activate() {
    if (enabled) return;
    // Call consent before sending the SDK request, and deny advertising.
    window.clarity = window.clarity || function (...args) { (window.clarity.q ||= []).push(args); };
    consent("granted");
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/" + id;
    script.referrerPolicy = "no-referrer";
    document.head.append(script);
    enabled = true;
    status.textContent = "Optional guide analytics are on for this browser tab.";
  }
  panel.hidden = false;
  status.textContent = "Optional guide analytics are off.";
  allow.addEventListener("click", () => { store("adult-opt-in"); activate(); });
  decline.addEventListener("click", () => {
    store("declined");
    if (enabled) { consent("denied"); location.reload(); }
    else status.textContent = "Optional guide analytics are off.";
  });
  try { if (sessionStorage.getItem(key) === "adult-opt-in") activate(); } catch { /* default denied */ }
})();
