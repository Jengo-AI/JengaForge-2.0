import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("workspace navigation uses the catalog count and exposes the current page", () => {
  const shell = source("../src/components/ShellLayout.tsx");
  assert.doesNotMatch(shell, /All 12/);
  assert.match(shell, /All \$\{JENGA_TOOLS\.length\} workspaces/);
  assert.match(shell, /aria-current=\{isActive \? "page" : undefined\}/);
});

test("workspace search labels its controls, reports results, and restores search focus", () => {
  const hub = source("../src/components/sections/OverviewHub.tsx");
  assert.match(hub, /<label htmlFor="workspace-search"/);
  assert.match(hub, /aria-pressed=\{stageFilter === stage\}/);
  assert.match(hub, /<p role="status"[\s\S]*filteredTools\.length/);
  assert.match(hub, /searchInput\.current\?\.focus\(\)/);
});
