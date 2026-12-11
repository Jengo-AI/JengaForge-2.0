import { strict as assert } from "node:assert";
import { test } from "node:test";
import { coverCrop, wrapThumbnailTitle } from "../src/lib/thumbnailLayout.ts";

test("crops a portrait or ultrawide source to centered 16:9", () => {
  assert.deepEqual(coverCrop(720, 1280), { x: 0, y: 437.5, width: 720, height: 405 });
  assert.deepEqual(coverCrop(3000, 720), { x: 860, y: 0, width: 1280, height: 720 });
  assert.throws(() => coverCrop(0, 720), /invalid/);
});

test("wrap keeps order, normalizes whitespace, rejects overflow", () => {
  const width = (line: string) => line.length;
  assert.deepEqual(wrapThumbnailTitle(" One  two three four ", width, 8), ["One two", "three", "four"]);
  assert.equal(wrapThumbnailTitle("oversize", width, 4), null);
  assert.equal(wrapThumbnailTitle("one two six red", width, 4), null);
});
