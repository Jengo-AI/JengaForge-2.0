export const MEDIA_PRESETS = [
  { id: "text", label: "Text", guidance: "Name the reader, the intended outcome, and the structure of the answer." },
  { id: "image", label: "Image", guidance: "Specify subject, composition, framing, light, palette, and visual style." },
  { id: "video", label: "Video", guidance: "Specify duration, action beats, camera motion, pacing, and whether there is dialogue or ambient sound." },
  { id: "audio", label: "Audio", guidance: "Specify voice or instrumentation, mood, pacing, duration, and the delivery format." },
  { id: "code", label: "Code", guidance: "Specify runtime and inputs, expected behavior, edge cases, and examples or acceptance tests." },
] as const;

type Media = typeof MEDIA_PRESETS[number]["id"];

export function buildLocalPrompt(media: Media, input: {
  system: string; task: string; constraints: string; variables: Record<string, string>;
}) {
  const preset = MEDIA_PRESETS.find(({ id }) => id === media)!;
  const resolve = (value: string) => value.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) =>
    Object.hasOwn(input.variables, key) && input.variables[key].trim() ? input.variables[key] : placeholder).trim();
  return [
    ["Role", resolve(input.system)],
    ["Task", resolve(input.task)],
    ["Constraints", resolve(input.constraints)],
    [preset.label + " production checklist", preset.guidance],
  ].filter(([, value]) => value).map(([title, value]) => `${title}\n${value}`).join("\n\n");
}

export const VISUAL_DNA_FIELDS = [
  ["subject", "Subject"], ["aesthetic", "Aesthetic"], ["composition", "Composition"],
  ["lighting", "Lighting"], ["palette", "Palette"], ["technical", "Camera / technique"],
  ["motion", "Motion"], ["mood", "Mood"],
] as const;

export type VisualDNA = Partial<Record<typeof VISUAL_DNA_FIELDS[number][0], string>>;
export type VisualOutput = "image" | "video";

export function compileVisualPrompt(target: VisualOutput, notes: VisualDNA, aspectRatio: string, remixDirective: string) {
  const visualDNA: VisualDNA = {};
  const lines = VISUAL_DNA_FIELDS.flatMap(([key, label]) => {
    const value = notes[key]?.trim();
    if (!value) return [];
    visualDNA[key] = value;
    return [`${label}: ${value}`];
  });
  const directive = remixDirective.trim();
  return {
    schemaVersion: 1,
    target,
    aspectRatio,
    visualDNA,
    remixDirective: directive,
    prompt: [
      target === "video" ? "Create a video." : "Create an image.",
      `Aspect ratio: ${aspectRatio}`,
      ...lines,
      ...(directive ? [`Remix direction: ${directive}`] : []),
    ].join("\n"),
  };
}
