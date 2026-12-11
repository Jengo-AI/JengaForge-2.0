import assert from "node:assert/strict";
import { test } from "node:test";
import { compileContextPacket } from "../src/lib/contextPacket.ts";
import type { ContextBlock } from "../src/types/jenga.ts";
import { compileDesignTokens, DESIGN_TOKEN_PRESETS } from "../src/lib/jengaDesignTokens.ts";

const block = (overrides: Partial<ContextBlock> = {}): ContextBlock => ({
  id: "test-id",
  enabled: true,
  title: "Starter",
  kind: "Domain Docs",
  weight: "High",
  content: "Context example",
  ...overrides,
});

test("context packet only exports enabled blocks, in displayed order independent of stored order", () => {
  const blocks = [
    block({ title: "First", order: 9 }),
    block({ title: "Hidden", enabled: false }),
    block({ title: "Second", order: 1 }),
  ];
  const result = compileContextPacket(blocks, "json");
  assert.deepEqual(JSON.parse(result.packet).blocks.map(({ title }: {title: string}) => title), ["First", "Second"]);
  assert.equal(compileContextPacket(blocks, "json").packet, result.packet);
  assert.equal(result.activeCount, 2);
  assert.equal(result.estimatedTokens, Math.ceil(result.packet.length / 4));
});

test("context export escapes XML and keeps embedded Markdown in a literal fence", () => {
  const blocks = [block({ title: 'A & "B"', content: '<tag>\u0000\r\n````\n# heading' })];
  const { packet } = compileContextPacket(blocks, "xml");
  assert.match(packet, /A &amp; &quot;B&quot;/);
  assert.match(packet, /&lt;tag&gt;�&#13;/);
  assert.ok(!packet.includes("\u0000"));
  const markdown = compileContextPacket(blocks, "markdown").packet;
  assert.ok(markdown.includes("\n`````text\n"));
  assert.ok(markdown.endsWith("\n`````\n"));
  assert.match(compileContextPacket(blocks, "text").packet, /^Block 1: A/);
});

test("context rejects empty stacks and enforces single block and total budgets", () => {
  assert.throws(() => compileContextPacket([block({ enabled: false })], "xml"), /at least one/);
  assert.throws(() => compileContextPacket([block({ content: "x".repeat(12001) })], "xml"), /12,000/);
  assert.throws(() => compileContextPacket(Array.from({ length: 61 }, () => block()), "xml"), /60 blocks/);
  assert.throws(() => compileContextPacket(Array.from({ length: 9 }, () => block({ content: "x".repeat(12000) })), "xml"), /100,000/);
});

test("design tokens compile deterministic CSS, Tailwind v4 and JSON", () => {
  const input = { ...DESIGN_TOKEN_PRESETS.Jengo, accent: "#ffcc11", spacing: "00", radius: "64" };
  const css = compileDesignTokens(input, "css");
  assert.deepEqual(css.errors, {});
  assert.equal(css.values?.accent, "#FFCC11");
  assert.match(css.output!, /--jenga-spacing: 0px;/);
  const tailwind = compileDesignTokens(input, "tailwind");
  assert.match(tailwind.output!, /^@theme/);
  assert.match(tailwind.output!, /--color-jenga-accent: #FFCC11;/);
  assert.match(tailwind.output!, /--radius-jenga: 64px;/);
  const json = compileDesignTokens(input, "json");
  assert.deepEqual(JSON.parse(json.output!).layout.radius, { type: "dimension", value: "64px" });
  assert.equal(compileDesignTokens(input, "json").output, json.output);
});

test("design tokens reject invalid colors and out-of-range or nonnumeric dimensions", () => {
  const result = compileDesignTokens({
    ...DESIGN_TOKEN_PRESETS.Jengo, accent: "red", onAccent: "#fff", spacing: "65", radius: "1e1",
  }, "css");
  assert.deepEqual(Object.keys(result.errors), ["accent", "onAccent", "spacing", "radius"]);
  assert.equal(result.values, null);
  assert.equal(result.output, null);
});
