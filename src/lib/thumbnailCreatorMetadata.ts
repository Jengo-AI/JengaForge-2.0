export const CREATOR_TITLE_LIMIT = 100;
export const CREATOR_DESCRIPTION_LIMIT = 5000;
export const CREATOR_TAGS_INPUT_LIMIT = 600;
const CREATOR_TAGS_TOTAL_LIMIT = 500;
const CREATOR_TAG_COUNT_LIMIT = 30;

export interface CreatorMetadataDraft {
  title: string;
  description: string;
  tags: string;
}

export function compileCreatorMetadata(draft: CreatorMetadataDraft, format: "text" | "json") {
  const title = draft.title.trim();
  const description = draft.description.trim();
  if (!title || title.length > CREATOR_TITLE_LIMIT || /[\r\n]/.test(title)) {
    throw new Error("Enter a one-line video title of up to 100 characters.");
  }
  if (description.length > CREATOR_DESCRIPTION_LIMIT) throw new Error("Use 5,000 characters or fewer in the description.");
  if (draft.tags.length > CREATOR_TAGS_INPUT_LIMIT) throw new Error("Shorten the tags before export.");
  const tags: string[] = [];
  const seen = new Set<string>();
  for (const entry of draft.tags.split(/[,\r\n]+/)) {
    const tag = entry.trim();
    if (tag && !seen.has(tag.toLowerCase())) {
      seen.add(tag.toLowerCase());
      tags.push(tag);
    }
  }
  if (tags.length > CREATOR_TAG_COUNT_LIMIT || tags.join(", ").length > CREATOR_TAGS_TOTAL_LIMIT) {
    throw new Error("Use up to 30 tags and 500 characters total, including separators.");
  }
  const metadata = { version: 1, title, description, tags };
  const output = format === "json" ? JSON.stringify(metadata, null, 2) + "\n"
    : `VIDEO TITLE\n${title}\n\nDESCRIPTION\n${description}\n\nTAGS\n${tags.join(", ")}\n`;
  return { output, metadata };
}
