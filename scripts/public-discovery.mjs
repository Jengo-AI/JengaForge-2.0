// Only the dedicated production public beta may be advertised to search engines.
const origin = "https://jengaforge-v2-production.web.app";

export const guidePages = Object.freeze([
  {
    path: "/guides/context-engineering-kenya.html",
    workspace: "jengacontext",
    title: "Context engineering for AI creators in Kenya | JengaForge 2.0",
    heading: "Context engineering for AI creators in Kenya",
    description: "Assemble reusable instructions and examples in JengaContext, then export a context packet locally. A practical guide for Kenyan and global online creators.",
    steps: [
      ["Write reusable instructions", "Add a block for your brief, rules, domain facts or examples. For instance, specify the audience for a Nairobi creator's fictional video brief."],
      ["Organize the packet", "Enable the blocks you need and arrange them in order. The token count is a rough size estimate, not a model tokenizer."],
      ["Export locally", "Preview and download XML, Markdown, plain text or JSON. Copy it into an AI tool only after inspecting it for secrets and personal data."],
    ],
    limits: "Guests compile locally. This public beta is designed to support private JengaContext cloud sync with a Google account; hosted sign-in must be verified before relying on it. No hosted AI inference is offered here.",
    action: "Open JengaContext",
  },
  {
    path: "/guides/youtube-thumbnail-kenya.html",
    workspace: "thumbnailsafi",
    title: "YouTube thumbnail design for creators in Kenya | JengaForge 2.0",
    heading: "YouTube thumbnail design for creators in Kenya",
    description: "Use Thumbnail Safi's local workspace to crop your own photo, compose a title, export a YouTube cover and prepare video metadata without uploading media.",
    steps: [
      ["Choose a photo you own", "Use a JPG, PNG or WebP from your project instead of an image you do not have permission to use."],
      ["Prepare the cover", "Frame the photo and add a short, legible title. The local canvas prepares a 1280 × 720 image that you can download as PNG."],
      ["Prepare metadata", "Draft your title, description and tags, then download your own text or JSON. Review the wording before publishing it yourself."],
    ],
    limits: "This is a local beta editor, not an AI image generator, search ranking predictor, YouTube publisher or click-through-rate guarantee. No hosted AI is offered on this site.",
    action: "Open Thumbnail Safi",
  },
  {
    path: "/guides/creator-workflow-stacks-kenya.html",
    workspace: "workflowstacks",
    title: "AI workflow planning for creators in Kenya | JengaForge 2.0",
    heading: "AI workflow planning for creators in Kenya",
    description: "Plan a repeatable content creation or product-building sequence with Workflow Stacks. Save and reopen the steps as a small local JSON file.",
    steps: [
      ["Choose a workflow", "Select relevant steps from six supported workspace stages: prompting, context, visual briefs, UI, thumbnail and distribution planning."],
      ["Arrange and name the steps", "For a sample Kenyan video explainer, begin with a brief, organize context, prepare a thumbnail and track the distribution checklist."],
      ["Save and reuse the plan", "Download the versioned JSON stack to your own device, and reopen it in the same workspace when planning another project."],
    ],
    limits: "Stacks record a plan, not an automated agent or an executed workflow. They do not save to the cloud, publish posts or pay creators; hosted AI is not available on this public beta.",
    action: "Open Workflow Stacks",
  },
]);

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const projectIdIsValid = (value) => typeof value === "string" && /^[A-Za-z0-9]{5,30}$/.test(value);

export function renderRootMeta(production) {
  if (!production) return '<meta name="robots" content="noindex, nofollow" />';
  return [
    '<meta name="robots" content="index, follow" />',
    '<meta name="google-site-verification" content="mZIClsA_D9VpBiKDXmwmjcGEZsfBk_9sfMx5C44joho" />',
    '<meta name="msvalidate.01" content="9DED4E3240E448D595246213A19B6A83" />',
    '<link rel="canonical" href="' + origin + '/" />',
    '<meta property="og:url" content="' + origin + '/" />',
  ].join("\n    ");
}
export function renderRobots(production) {
  return production
    ? "User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /__/\nSitemap: " + origin + "/sitemap.xml\n"
    : "User-agent: *\nAllow: /\n";
}
export function renderSitemap(production) {
  return production ? '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ["/", ...guidePages.map(({ path }) => path)].map((path) => "  <url><loc>" + origin + path + "</loc></url>").join("\n") +
    "\n</urlset>\n" : "";
}
export function renderGuide(page, production, projectId) {
  // The script is omitted completely in preview/unconfigured builds.
  const analytics = production && projectIdIsValid(projectId);
  const url = origin + page.path;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<meta name="robots" content="${production ? "index, follow" : "noindex, nofollow"}">
<meta name="referrer" content="no-referrer">
${production ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` : ""}
<meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(page.title)}"><meta property="og:description" content="${escapeHtml(page.description)}"><meta name="twitter:card" content="summary">
<link rel="stylesheet" href="/guide.css">
${analytics ? `<script defer src="/guide-analytics.js" data-clarity-project="${projectId}"></script>` : ""}
</head><body data-clarity-mask="true">
<header><a class="brand" href="/">JengaForge 2.0</a><span>Jengo AI · Public beta</span></header>
<main><nav aria-label="Breadcrumb"><a href="/">Toolbox</a> / Creator guide</nav>
<section class="hero"><p class="eyebrow">Online creator guides · Kenya and beyond</p>
<h1>${escapeHtml(page.heading)}</h1><p class="intro">${escapeHtml(page.description)}</p>
<a class="cta" href="/#${page.workspace}">${escapeHtml(page.action)}</a></section>
<section aria-labelledby="steps"><h2 id="steps">How to get started</h2><ol class="steps">
${page.steps.map(([heading, body]) => `<li><h3>${escapeHtml(heading)}</h3><p>${escapeHtml(body)}</p></li>`).join("\n")}
</ol></section>
<section class="limits"><h2>What the beta supports</h2><p>${escapeHtml(page.limits)}</p><p>JengaForge 2.0 is separate from the original <a href="https://jenga-forge.vercel.app/">JengaForge tool directory</a>. It is an online toolbox, not a local office or an in-person service.</p></section>
<section><h2>Explore another guide</h2><ul>${guidePages.filter(({ path }) => path !== page.path).map((other) => `<li><a href="${other.path}">${escapeHtml(other.heading)}</a></li>`).join("")}</ul></section>
</main><footer><a href="/privacy.html">Privacy and analytics</a> · <a href="mailto:aicreatorske@gmail.com">Jengo AI beta feedback</a>
${analytics ? `<section id="analytics-choice" hidden aria-label="Optional analytics"><p>Optional Microsoft Clarity analytics can record visits, clicks and scrolling on public guides only. If you are 18 or older, you may choose to allow these analytics. Advertising permission stays off; workspace content is excluded. Consent applies to this page; reopening or navigating requires a fresh choice. Withdrawing also notifies other open guides.</p><div class="choices"><button id="analytics-allow" type="button">I am 18+; allow analytics</button><button id="analytics-decline" type="button">Keep analytics off / withdraw</button></div><p id="analytics-status" role="status"></p></section>` : ""}
</footer></body></html>
`;
}
