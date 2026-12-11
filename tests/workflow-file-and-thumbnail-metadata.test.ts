import assert from "node:assert/strict";
import { test } from "node:test";
import { readWorkflowStack, STACK_FILE_MAX_BYTES, writeWorkflowStack } from "../src/lib/workflowStackFile.ts";
import { compileCreatorMetadata } from "../src/lib/thumbnailCreatorMetadata.ts";

test("stack files round-trip through the v1 contract without losing stage order", () => {
  const file = writeWorkflowStack("  My stack  ", ["jengaui", "jengacontext", "postiflow"]);
  const { title, steps } = readWorkflowStack(file);
  assert.equal(title, "My stack");
  assert.deepEqual(steps.map((step) => step.id), ["jengaui", "jengacontext", "postiflow"]);
  assert.equal(JSON.parse(file).version, 1);
});

test("v1 import uses local stage copy and accepts earlier stack exports", () => {
  const file = JSON.stringify({ version: 1, title: "Example", steps: [{ id: "jengaui", name: "Override", goal: "Custom" }] });
  assert.equal(readWorkflowStack(file).steps[0].name, "JengaUI");
  assert.notEqual(readWorkflowStack(file).steps[0].goal, "Custom");
});

test("stack import rejects wrong versions, duplicate or unknown steps, and oversized files", () => {
  const file = (steps: unknown[], version = 1) => JSON.stringify({ version, title: "Demo", steps });
  assert.throws(() => readWorkflowStack("not json"), /valid JSON/);
  assert.throws(() => readWorkflowStack(file([], 2)), /version 1/);
  assert.throws(() => readWorkflowStack(file([])), /one to six/);
  assert.throws(() => readWorkflowStack(file([{ id: "constructor" }])), /unsupported/);
  assert.throws(() => readWorkflowStack(file([{ id: "jengaui" }, { id: "jengaui" }])), /duplicate/);
  assert.throws(() => readWorkflowStack("界".repeat(STACK_FILE_MAX_BYTES / 2)), /16 KB/);
});

test("metadata exports entered content only; tags are normalized and ordered", () => {
  const draft = { title: "  Nairobi makers  ", description: "First line.\nSecond line.", tags: "Tools, Nairobi\n,tools,   ,  Makers" };
  const { metadata, output } = compileCreatorMetadata(draft, "json");
  assert.deepEqual(metadata.tags, ["Tools", "Nairobi", "Makers"]);
  assert.equal(metadata.title, "Nairobi makers");
  assert.deepEqual(JSON.parse(output), metadata);
  assert.match(compileCreatorMetadata(draft, "text").output, /DESCRIPTION\nFirst line\.\nSecond line\.\n\nTAGS\nTools, Nairobi, Makers/);
});

test("metadata requires a bounded one-line title and limits description and tags", () => {
  const draft = { title: "Nairobi makers", description: "", tags: "" };
  assert.throws(() => compileCreatorMetadata({ ...draft, title: "\n" }, "text"), /one-line/);
  assert.throws(() => compileCreatorMetadata({ ...draft, title: "line\nline" }, "json"), /one-line/);
  assert.throws(() => compileCreatorMetadata({ ...draft, description: "x".repeat(5001) }, "json"), /5,000/);
  assert.throws(() => compileCreatorMetadata({ ...draft, tags: "x".repeat(501) }, "json"), /500/);
  assert.throws(() => compileCreatorMetadata({ ...draft, tags: Array.from({length:31}, (_, index) => index).join(",") }, "json"), /30/);
});
