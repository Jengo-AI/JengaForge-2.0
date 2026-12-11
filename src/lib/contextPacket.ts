import type { ContextBlock } from "../types/jenga";

export const CONTEXT_TITLE_LIMIT = 120;
export const CONTEXT_BLOCK_LIMIT = 12_000;
export const CONTEXT_PACKET_LIMIT = 100_000;
export const CONTEXT_BLOCK_COUNT_LIMIT = 60;

export const CONTEXT_FORMATS = {
  xml: "XML",
  markdown: "Markdown",
  text: "Plain text",
  json: "JSON",
} as const;
export type ContextFormat = keyof typeof CONTEXT_FORMATS;

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const xml = (value: string) => Array.from(value).map((character) => {
  const point = character.codePointAt(0)!;
  if (point === 13) return "&#13;";
  if (point === 9 || point === 10 || (point >= 32 && point <= 0xd7ff) ||
      (point >= 0xe000 && point <= 0xfffd) || (point >= 0x10000 && point <= 0x10ffff)) {
    return escapes[character] ?? character;
  }
  return "\uFFFD";
}).join("");

function codeFence(value: string) {
  const runs = value.match(/`+/g) ?? [];
  return "`".repeat(runs.reduce((length, run) => Math.max(length, run.length + 1), 3));
}

export function compileContextPacket(blocks: readonly ContextBlock[], format: ContextFormat) {
  // The workspace array is the source of truth for ordering; priority is descriptive.
  const active = blocks.filter((block) => block.enabled)
    .map(({ title, kind, weight, content }) => ({ title, kind, weight, content }));
  if (!active.length) throw new Error("Enable at least one context block.");
  if (active.length > CONTEXT_BLOCK_COUNT_LIMIT) throw new Error("Enable no more than 60 blocks.");
  let characters = 0;
  for (const block of active) {
    if (!block.title.trim() || block.title.length > CONTEXT_TITLE_LIMIT ||
        !block.content.trim() || block.content.length > CONTEXT_BLOCK_LIMIT) {
      throw new Error("Each active block needs a title of up to 120 characters and content of up to 12,000 characters.");
    }
    characters += block.title.length + block.content.length;
  }
  if (characters > CONTEXT_PACKET_LIMIT) throw new Error("Reduce the active stack to 100,000 characters or fewer.");

  let packet: string;
  if (format === "xml") {
    packet = '<?xml version="1.0" encoding="UTF-8"?>\n<context>\n' + active.map((block) =>
      `  <block kind="${xml(block.kind)}" priority="${xml(block.weight)}"><title>${xml(block.title)}</title><content>${xml(block.content)}</content></block>`
    ).join("\n") + "\n</context>\n";
  } else if (format === "json") {
    packet = JSON.stringify({ version: 1, blocks: active }, null, 2) + "\n";
  } else if (format === "markdown") {
    packet = "# Context packet\n\n" + active.map((block, index) => {
      const value = `${block.title}\n${block.kind} · Priority: ${block.weight}\n\n${block.content}`;
      const fence = codeFence(value);
      return `## Block ${index + 1}\n\n${fence}text\n${value}\n${fence}`;
    }).join("\n\n") + "\n";
  } else {
    packet = active.map((block, index) =>
      `Block ${index + 1}: ${block.title}\n${block.kind} · Priority: ${block.weight}\n\n${block.content}`
    ).join("\n\n") + "\n";
  }

  return { packet, activeCount: active.length, estimatedTokens: Math.ceil(packet.length / 4) };
}

export function downloadContextPacket(packet: string, format: ContextFormat) {
  const extensions: Record<ContextFormat, string> = { xml: "xml", json: "json", markdown: "md", text: "txt" };
  const types: Record<ContextFormat, string> = { xml: "application/xml", json: "application/json", markdown: "text/markdown", text: "text/plain" };
  const url = URL.createObjectURL(new Blob([packet], { type: `${types[format]};charset=utf-8` }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `jenga-context.${extensions[format]}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
