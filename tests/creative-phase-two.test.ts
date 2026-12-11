import test from "node:test";
import assert from "node:assert/strict";
import { appendPromptRevision, videoFrameSize, type PromptDraft } from "../src/lib/creativePhaseTwo.ts";

test("revisions are immutable copies and a restore appends without altering history", () => {
  const draft: PromptDraft = { system: "", task: "first", variantB: "alternate", constraints: "", variables: { item: "brick" }, media: "video" };
  const first = appendPromptRevision([], draft);
  draft.task = "second";
  draft.variables.item = "wrench";
  const second = appendPromptRevision(first, draft);
  const restored = appendPromptRevision(second, first[0].draft, 1);
  assert.deepEqual(restored.map(({ number, draft: { task }, restoredFrom }) => [number, task, restoredFrom]), [[3,"first",1],[2,"second",undefined],[1,"first",undefined]]);
  assert.equal(restored[0].draft.variables.item, "brick");
  assert.equal(second.length, 2);
  assert.ok(Object.isFrozen(first[0].draft.variables));
  assert.equal(Array.from({ length: 30 }).reduce<ReturnType<typeof appendPromptRevision>>((history) => appendPromptRevision(history, draft), []).length, 20);
});

test("local video frames preserve ratio, bound both axes and reject invalid dimensions", () => {
  assert.deepEqual(videoFrameSize(3840, 2160), { width: 960, height: 540 });
  assert.deepEqual(videoFrameSize(1080, 1920), { width: 540, height: 960 });
  assert.deepEqual(videoFrameSize(100, 200), { width: 100, height: 200 });
  assert.equal(videoFrameSize(0, 1080), null);
  assert.equal(videoFrameSize(Infinity, 1080), null);
});
