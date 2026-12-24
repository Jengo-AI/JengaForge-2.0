# JengaForge 2.0 beta post-launch discovery

This release is the separate Firebase public beta, not the original
JengaForge catalog. It is an online product. Its public beta provides local
context packets, thumbnail/metadata preparation and workflow planning; signed-in
JengaContext sync is designed for a dedicated Firebase project and must be checked
on the hosted site. Hosted inference, community publishing and real payments
remain unavailable. Do not list these as live services or advertise a local office.

## Build and publish

Use the production variables and release checks in [PRODUCTION.md](PRODUCTION.md).
A build with both `VITE_FIREBASE_RELEASE=production` and
`VITE_FIREBASE_PROJECT_ID=jengaforge-v2-production` generates the public robots,
sitemap, verification meta tags and three static guides. Preview builds have
noindex HTML and no sitemap/public ownership tags. No new Firebase rules
or account permissions are required by this change.

* / — guest toolbox with crawlable fallback description and public guide links
* /guides/context-engineering-kenya.html — local context packet guide
* /guides/youtube-thumbnail-kenya.html — local thumbnail and metadata guide
* /guides/creator-workflow-stacks-kenya.html — local planning guide
* /robots.txt — permits public crawling including AI crawlers; excludes API and
  Firebase internal authentication endpoints. Robots is not access control.
* /sitemap.xml — only the four canonical public pages
* /privacy.html — policy page remains accessible but is noindex

Each static page works without client-side JavaScript. The CTA opens its
existing workspace with an allowlisted hash; private data never appears in the URL.
Do not include app fragments, private account data, API endpoints, or
nonexistent services in the sitemap. Existing Firebase access rules still apply.
After exact release and privacy QA, deploy the dedicated production Hosting
config only. Check the actual live HTTP status, XML content type, robots,
HTML canonical and verification tags and all guide links on mobile and desktop.
Google and Bing ownership tags in the production HTML are public tokens from
the verified account; they are not credentials.

## Search Console / Bing Webmaster Tools

Verify the exact URL-prefix property
`https://jengaforge-v2-production.web.app/` separately in
[Google Search Console](https://search.google.com/search-console) and
[Bing Webmaster Tools](https://www.bing.com/webmasters/).
The public tags are present only in the production-targeted build.
After the deployed tag is readable and ownership is verified, submit
`https://jengaforge-v2-production.web.app/sitemap.xml` to both. Review URL
inspection/crawl errors and indexing coverage. Sitemap submission is not
an indexing or ranking guarantee.

## Optional Microsoft Clarity (off by default)

Clarity is deliberately **not** on the toolbox, root, privacy page or any
interactive workspace. Only these three separate static guide documents may
load Clarity, after the visitor actively confirms they are 18+ and consents.
Do not enable if the guides target children.

1. In the authorized Clarity account create a separate project for the
   exact beta host. Keep Consent Mode enabled with analytics and ad storage
   default denied. Configure strict masking; never unmask content.
2. Confirm the project is for adult users and review applicable privacy
   requirements and the published privacy disclosure with the owner.
3. Set public build-time `VITE_CLARITY_PROJECT_ID` and
   `VITE_CLARITY_GUIDE_CONSENT_READY=true` only after the above. Leaving either
   unset disables the integration.
4. Use a fresh browser: visit a production guide directly; verify no
   requests to Clarity and no new Clarity cookies before choosing. Decline
   and verify no tracking. Accept and verify only the approved project
   and consentv2 analytics granted / advertising denied. Inspect actual
   masked recording and ensure no personal identifiers, user-entered data,
   signed-in pages or uploaded images appear.
5. Open two guides in separate tabs, opt in on both, then withdraw from one.
   Verify the denied signal and reload stop SDK loading in both. No grant is persisted;
   reload requires a fresh opt-in. If shared storage or BroadcastChannel is unavailable,
   opting in must leave analytics off. Test query/hash changes and restoring a
   browser-cached (back/forward) page; active analytics must revoke and reload. Check the root/toolbox, privacy page, query parameters,
   hash fragments and preview builds have no analytics instrumentation.
6. Capture the exact deployed version and test evidence. If anything fails,
   disable the consent-ready flag and rebuild. Do not use fabricated data.

References: [Microsoft consent API](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)
and [masking/client API](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-api).

## Speed and customer discovery

Run mobile and desktop
[PageSpeed Insights](https://pagespeed.web.dev/) for the live toolbox and guides.
Compare the exact URLs and release before/after; distinguish field data from
lab simulations and report no-score rather than inventing an estimate. The
static guides deliberately have no framework, external fonts or media.
Review accessibility and bundle size in CI.

Baseline measured December 23, 2026: mobile Lighthouse scores 100/100/100/100
with FCP/LCP 1.5 s and TBT 20 ms; desktop scores 100/100/100/100
with FCP/LCP 0.4 s and TBT 0 ms. These are synthetic lab measurements,
not real-user field data. [Baseline report](https://pagespeed.web.dev/analysis/https-jengaforge-v2-production-web-app/tf1vad1o505ydi0uyru96a?form_factor=mobile).
The new guide pages have very small standalone HTML/CSS and no always-loaded
third-party script. Recheck after deployment rather than claiming an improvement.

The product is online-only, so don't create a Google Business Profile unless
the organization genuinely becomes eligible. For external reviews, claim only
eligible official profiles representing this beta accurately, identify the
separate catalog where needed, and solicit neutral honest feedback from actual
users (without incentives or fake reviews). No review badges or ratings are
asserted by this release. Google Business Profile eligibility:
https://support.google.com/business/answer/3038177.
