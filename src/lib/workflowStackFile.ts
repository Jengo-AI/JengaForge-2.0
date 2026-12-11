import type { ToolId } from "../types/jenga";

export const STACK_FILE_MAX_BYTES = 16 * 1024;
export const STACK_TITLE_LIMIT = 80;
export const WORKFLOW_STAGES = [
  { id: "jengaprompts", name: "JengaPrompts", goal: "Write the objective and output requirements." },
  { id: "jengacontext", name: "JengaContext", goal: "Assemble and export reusable instructions." },
  { id: "vizprompts", name: "VizPrompts Studio", goal: "Prepare an editable visual brief." },
  { id: "jengaui", name: "JengaUI", goal: "Specify reusable design tokens." },
  { id: "thumbnailsafi", name: "Thumbnail Safi", goal: "Prepare a readable cover and export it." },
  { id: "postiflow", name: "PostiFlow", goal: "Track distribution without publishing automatically." },
] as const satisfies ReadonlyArray<{ id: ToolId; name: string; goal: string }>;

type WorkflowStage = (typeof WORKFLOW_STAGES)[number];
const validStages = new Map<string, WorkflowStage>(WORKFLOW_STAGES.map((stage) => [stage.id, stage]));
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function workflowStagesFor(steps: readonly ToolId[]) {
  return steps.flatMap((id) => {
    const stage = validStages.get(id);
    return stage ? [stage] : [];
  });
}

export function readWorkflowStack(text: string) {
  if (new TextEncoder().encode(text).length > STACK_FILE_MAX_BYTES) {
    throw new Error("Choose a stack JSON under 16 KB.");
  }
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error("This is not a valid JSON file."); }
  if (!isRecord(data) || data.version !== 1) throw new Error("This isn't a version 1 Workflow Stacks file.");
  if (typeof data.title !== "string" || !data.title.trim() || data.title.length > STACK_TITLE_LIMIT) {
    throw new Error("The stack needs a name of up to 80 characters.");
  }
  if (!Array.isArray(data.steps) || !data.steps.length || data.steps.length > WORKFLOW_STAGES.length) {
    throw new Error("The stack needs one to six supported steps.");
  }
  const stages: WorkflowStage[] = [];
  const used = new Set<string>();
  for (const entry of data.steps) {
    const stage = isRecord(entry) && typeof entry.id === "string" ? validStages.get(entry.id) : undefined;
    if (!stage) throw new Error("The stack contains an unsupported step.");
    if (used.has(stage.id)) throw new Error("Remove duplicate steps from the stack file before importing.");
    used.add(stage.id);
    stages.push(stage);
  }
  // Names/goals are taken only from the local catalog, never imported.
  return { title: data.title.trim(), steps: stages };
}

export function writeWorkflowStack(title: string, steps: readonly ToolId[]) {
  const candidate = JSON.stringify({ version: 1, title, steps: steps.map((id) => ({ id })) });
  const valid = readWorkflowStack(candidate);
  return JSON.stringify({ version: 1, title: valid.title, steps: valid.steps }, null, 2) + "\n";
}
