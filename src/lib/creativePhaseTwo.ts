export interface PromptDraft {
  system: string;
  task: string;
  variantB: string;
  constraints: string;
  variables: Record<string, string>;
  media: "text" | "image" | "video" | "audio" | "code";
}

export interface PromptRevision {
  readonly number: number;
  readonly restoredFrom?: number;
  readonly draft: Readonly<Omit<PromptDraft, "variables">> & { readonly variables: Readonly<Record<string, string>> };
}

export function appendPromptRevision(history: readonly PromptRevision[], draft: PromptDraft, restoredFrom?: number): PromptRevision[] {
  const entry = Object.freeze({
    number: (history[0]?.number ?? 0) + 1,
    ...(restoredFrom === undefined ? {} : { restoredFrom }),
    draft: Object.freeze({ ...draft, variables: Object.freeze({ ...draft.variables }) }),
  });
  return [entry, ...history].slice(0, 20);
}

export function videoFrameSize(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return null;
  const scale = Math.min(1, 960 / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
