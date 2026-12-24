import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { guidePages, renderGuide, renderRobots, renderSitemap, renderRootMeta } from "../scripts/public-discovery.mjs";

const origin = "https://jengaforge-v2-production.web.app";
test("production only indexes canonical public guides and guest root", () => {
 const sitemap = renderSitemap(true);
 assert.match(sitemap, /<loc>https:\/\/jengaforge-v2-production.web.app\/<\/loc>/);
 for (const page of guidePages) {
  assert.ok(sitemap.includes(origin + page.path));
  const html = renderGuide(page, true, "");
  assert.ok(html.includes('rel="canonical" href="' + origin + page.path + '"'));
  assert.ok(html.includes('href="/#' + page.workspace + '"'));
  assert.match(html, /hosted AI/);
  assert.doesNotMatch(html, /name="robots" content="noindex/);
 }
 assert.equal((sitemap.match(/<loc>/g) || []).length, guidePages.length + 1);
 assert.doesNotMatch(sitemap, /privacy|\/api\/|\/__\/|#/);
 assert.match(renderRobots(true), /User-agent: \*\nAllow: \/\n/);
 assert.ok(renderRobots(true).includes(origin + "/sitemap.xml"));
 assert.equal(renderSitemap(false), "");
 assert.doesNotMatch(renderRobots(false), /Sitemap:/);
 assert.match(renderRootMeta(false), /noindex/);
 assert.doesNotMatch(renderRootMeta(false), /google-site-verification/);
 assert.match(renderRootMeta(true), /google-site-verification/);
 for (const page of guidePages) assert.match(renderGuide(page, false, "validid123"), /noindex/);
});

test("optional guide analytics script never loads on workspace, preview or unconfigured guides", () => {
 for (const page of guidePages) {
  assert.doesNotMatch(renderGuide(page, true, ""), /guide-analytics\.js/);
  assert.doesNotMatch(renderGuide(page, false, "validid123"), /guide-analytics\.js/);
  assert.doesNotMatch(renderGuide(page, true, "<script>"), /guide-analytics\.js/);
  assert.match(renderGuide(page, true, "validid123"), /data-clarity-mask="true"/);
  assert.match(renderGuide(page, true, "validid123"), /guide-analytics\.js/);
 }
 assert.doesNotMatch(readFileSync("index.html", "utf8"), /clarity\.ms\/tag|guide-analytics\.js/);
 assert.doesNotMatch(readFileSync("src/main.tsx", "utf8"), /clarity\.ms\/tag|guide-analytics\.js/);
});

function simulate(pathname: string, search = "", projectId = "validid123") {
 const handlers: Record<string, () => void> = {};
 const buttons = Object.fromEntries(["analytics-choice","analytics-allow","analytics-decline","analytics-status"].map((id) => [id, { hidden: true, textContent: "", addEventListener: (_: string, cb: () => void) => handlers[id] = cb }]));
 const inserted: any[] = [];
 const storage = new Map<string,string>();
 let reloads = 0;
 const sandbox: any = {
  document: { currentScript: { dataset: { clarityProject: projectId } }, referrer: "", getElementById: (id: string) => buttons[id], createElement: () => ({}), head: { append: (el: any) => inserted.push(el) } },
  location: { origin, pathname, search, hash: "", reload: () => reloads++ },
  sessionStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key,value) },
 };
 sandbox.window = sandbox;
 runInContext(readFileSync("public/guide-analytics.js","utf8"), createContext(sandbox));
 return { sandbox, inserted, handlers, reloads: () => reloads };
}

test("guide analytics waits for adult opt-in, denies ad storage, and stops on withdrawal", () => {
 const guide=simulate(guidePages[0].path);
 assert.equal(guide.inserted.length, 0);
 guide.handlers["analytics-allow"]();
 assert.equal(guide.inserted.length, 1);
 assert.equal(guide.inserted[0].src, "https://www.clarity.ms/tag/validid123");
 assert.equal(guide.sandbox.clarity.q[0][0], "consentv2");
 assert.equal(guide.sandbox.clarity.q[0][1].ad_Storage, "denied");
 assert.equal(guide.sandbox.clarity.q[0][1].analytics_Storage, "granted");
 guide.handlers["analytics-decline"]();
 assert.equal(guide.sandbox.clarity.q[1][1].analytics_Storage, "denied");
 assert.equal(guide.reloads(), 1);
 assert.equal(simulate("/").inserted.length, 0);
 assert.equal(simulate(guidePages[0].path, "?private=example").inserted.length, 0);
 assert.equal(simulate(guidePages[0].path,"","invalid/id").inserted.length, 0);
});
