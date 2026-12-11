import test from "node:test";
import assert from "node:assert/strict";
import { buildLocalPrompt, compileVisualPrompt, MEDIA_PRESETS } from "../src/lib/creativeWorkbench.ts";

test("local prompt renders media guidance and resolves only populated variables", () => {
  for (const preset of MEDIA_PRESETS) {
    const result = buildLocalPrompt(preset.id, {
      system: "Be helpful", task: "{{product}} / {{missing}} / {{constructor}}",
      constraints: "Stay concise", variables: { product: "KahawaPay" },
    });
    assert.match(result, /KahawaPay \/ \{\{missing\}\} \/ \{\{constructor\}\}/);
    assert.ok(result.includes(preset.guidance));
    assert.match(result, /Stay concise/);
  }
  assert.equal(new Set(MEDIA_PRESETS.map(({ guidance }) => guidance)).size, 5);
});

test("visual compilation exports only typed notes, no source image or invented confidence", () => {
  const notes = { subject: "Bronze robot", motion: "slow push", lighting: "  ", palette: "yellow", imageBase64: "private-data" };
  const result = compileVisualPrompt("video", notes, "9:16", "Keep the hard hat");
  assert.deepEqual(JSON.parse(JSON.stringify(result)).visualDNA, { subject: "Bronze robot", palette: "yellow", motion: "slow push" });
  assert.match(result.prompt, /Motion: slow push/);
  assert.match(result.prompt, /Keep the hard hat/);
  assert.equal(result.aspectRatio, "9:16");
  assert.doesNotMatch(JSON.stringify(result), /private-data|confidence|imageBase64/);
  assert.equal(result.schemaVersion, 1);
});
