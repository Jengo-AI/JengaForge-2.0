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

function simulate(pathname: string, search = "", projectId = "validid123", failsStorage = false, failsChannel = false) {
 const handlers: Record<string, (...args: any[]) => void> = {};
 const events: Record<string, (...args: any[]) => void> = {};
 const broadcasts: string[] = [];
 const buttons = Object.fromEntries(["analytics-choice","analytics-allow","analytics-decline","analytics-status"].map((id) => [id, { hidden: true, textContent: "", addEventListener: (_: string, cb: () => void) => handlers[id] = cb }]));
 const inserted: any[] = [];
 const storage = new Map<string,string>();
 let reloads = 0;
 const sandbox: any = {
  document: { addEventListener: (type: string, cb: any) => events[type] = cb, currentScript: { dataset: { clarityProject: projectId } }, referrer: "", getElementById: (id: string) => buttons[id], createElement: () => ({}), head: { append: (el: any) => inserted.push(el) } },
  location: { origin, pathname, search, hash: "", reload: () => reloads++ },
  crypto: { randomUUID: () => "unique" },
  localStorage: {
   getItem: (key: string) => { if (failsStorage) throw Error("unavailable"); return storage.get(key) ?? null; },
   setItem: (key: string, value: string) => { if (failsStorage) throw Error("unavailable"); storage.set(key,value); },
   removeItem: (key: string) => storage.delete(key),
  },
  addEventListener: (type: string, cb: any) => events[type] = cb,
  BroadcastChannel: class {
    constructor() { if (failsChannel) throw Error("unavailable"); }
    addEventListener(type: string, cb: any) { events[type] = cb; }
    postMessage(value: string) { broadcasts.push(value); }
  },
 };
 sandbox.window = sandbox;
 runInContext(readFileSync("public/guide-analytics.js","utf8"), createContext(sandbox));
 return { sandbox, inserted, handlers, events, broadcasts, reloads: () => reloads };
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

test("fail-closed and cross-tab guide withdrawals never persist a grant", () => {
 const path = guidePages[0].path;
 for (const blocked of [simulate(path,"","validid123",true),simulate(path,"","validid123",false,true)]) {
  blocked.handlers["analytics-allow"]();
  assert.equal(blocked.inserted.length, 0);
  assert.equal(blocked.sandbox.clarity, undefined);
 }
 const first = simulate(path);
 const second = simulate(guidePages[1].path);
 first.handlers["analytics-allow"]();
 second.handlers["analytics-allow"]();
 first.handlers["analytics-decline"]();
 assert.deepEqual(first.broadcasts, ["withdraw"]);
 second.events.message({data:"withdraw"});
 assert.equal(second.sandbox.clarity.q[1][1].analytics_Storage, "denied");
 assert.equal(second.reloads(), 1);
 const third = simulate(path);
 third.handlers["analytics-allow"]();
 third.events.storage({key:"jf2-guide-analytics-withdrawal-v2"});
 assert.equal(third.reloads(), 1);
 assert.equal(simulate(path).inserted.length, 0);
});

test("URL changes and restored cached pages require a fresh safe opt-in", () => {
 const path = guidePages[0].path;
 for (const change of [
  (guide: ReturnType<typeof simulate>) => { guide.sandbox.location.hash="#private"; },
  (guide: ReturnType<typeof simulate>) => { guide.sandbox.location.search="?private=1"; },
  (guide: ReturnType<typeof simulate>) => { guide.sandbox.location.pathname="/"; },
  (guide: ReturnType<typeof simulate>) => { guide.sandbox.document.referrer="https://other.example/private"; },
 ]) {
  const before = simulate(path);
  change(before);
  before.handlers["analytics-allow"]();
  assert.equal(before.inserted.length, 0);
  const after = simulate(path);
  after.handlers["analytics-allow"]();
  change(after);
  after.events.popstate({});
  assert.equal(after.sandbox.clarity.q[1][1].analytics_Storage, "denied");
  assert.equal(after.reloads(), 1);
 }
 const hash = simulate(path);
 hash.handlers["analytics-allow"]();
 hash.sandbox.location.hash = "#private";
 hash.events.hashchange({});
 assert.equal(hash.reloads(), 1);
 const cached = simulate(path);
 cached.handlers["analytics-allow"]();
 cached.events.pagehide({persisted:true});
 assert.equal(cached.sandbox.clarity.q[1][1].analytics_Storage, "denied");
 cached.events.pageshow({persisted:true});
 assert.equal(cached.reloads(), 1);
});
