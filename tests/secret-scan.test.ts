import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set([".git", "node_modules", "dist", "coverage"]);
const KEY_PATTERN = /AIza[0-9A-Za-z_-]{20,}/;

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

test("the working tree does not contain a Google API key", () => {
  const hits = walk(".").filter((path) => {
    try {
      return KEY_PATTERN.test(readFileSync(path, "utf8"));
    } catch {
      return false;
    }
  });
  assert.deepEqual(hits, []);
  assert.equal(statSync("firebase-applet-config.json", { throwIfNoEntry: false }), undefined);
});

test("storage rules deny all access", () => {
  for (const path of ["storage.rules", "infrastructure/storage.production.rules"]) {
    const rules = readFileSync(path, "utf8");
    assert.match(rules, /allow read, write: if false;/);
  }
});
