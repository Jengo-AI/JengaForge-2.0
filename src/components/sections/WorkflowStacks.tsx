import { useRef, useState } from "react";
import type { ToolId } from "../../types/jenga";

import {
  readWorkflowStack, STACK_FILE_MAX_BYTES, STACK_TITLE_LIMIT,
  WORKFLOW_STAGES, workflowStagesFor, writeWorkflowStack,
} from "../../lib/workflowStackFile";

export function WorkflowStacks({onSelect, title, setTitle, steps, setSteps}: {
  onSelect: (id: ToolId) => void;
  title: string;
  setTitle: (title: string) => void;
  steps: ToolId[];
  setSteps: React.Dispatch<React.SetStateAction<ToolId[]>>;
}) {
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState<ReturnType<typeof readWorkflowStack> | null>(null);
  const importAttempt = useRef(0);
  const chosen = workflowStagesFor(steps);

  async function readFile(file: File) {
    const attempt = ++importAttempt.current;
    setPending(null);
    setFeedback("");
    try {
      if (file.size > STACK_FILE_MAX_BYTES) throw new Error("Choose a stack JSON under 16 KB.");
      const imported = readWorkflowStack(await file.text());
      if (attempt === importAttempt.current) setPending(imported);
    } catch (error) {
      if (attempt === importAttempt.current) setFeedback(error instanceof Error ? error.message : "Could not read the stack file.");
    }
  }

  return <section className="space-y-5">
    <header><h1 className="font-display text-3xl font-bold">Workflow Stacks</h1>
      <p className="mt-2 text-sm text-[#57564e]">Choose reusable steps from this workspace. Download your stack as JSON or reopen an exported stack. Nothing is saved to the cloud or shared.</p>
    </header>
    <label className="grid gap-1 text-sm font-semibold">Stack name
      <input className="rounded border p-2" maxLength={STACK_TITLE_LIMIT} placeholder="e.g. Video explainer"
        value={title} onChange={(event) => {setTitle(event.currentTarget.value); setFeedback("");}} />
    </label>
    <div className="grid gap-2 sm:grid-cols-2">
      {WORKFLOW_STAGES.map((stage) => <label key={stage.id} className="flex gap-2 rounded border p-3">
        <input type="checkbox" checked={steps.includes(stage.id)} onChange={(event) => {
          const checked = event.currentTarget.checked;
          setSteps((list) => checked ? [...list, stage.id] : list.filter((id) => id !== stage.id));
          setFeedback("");
        }} />
        <span><strong>{stage.name}</strong><br/><span className="text-sm">{stage.goal}</span></span>
      </label>)}
    </div>
    {chosen.length > 0 && <div>
      <h2 className="font-semibold">Step order</h2>
      <ol className="list-decimal pl-6">
        {chosen.map((stage, index) => <li key={stage.id} className="my-2">
          <button type="button" className="underline" onClick={() => onSelect(stage.id)}>{stage.name}</button>
          <button type="button" className="ml-3 text-sm underline disabled:opacity-40" disabled={!index}
            aria-label={`Move ${stage.name} up`} onClick={() => {
              setSteps((list) => {
                const next = [...list];
                [next[index-1], next[index]] = [next[index], next[index-1]];
                return next;
              });
              setFeedback("");
            }}>Move up</button>
        </li>)}
      </ol>
    </div>}
    <button type="button" disabled={!title.trim() || !chosen.length} className="rounded bg-black px-4 py-2 text-[#ffe600] disabled:opacity-40"
      onClick={() => {
        const data = writeWorkflowStack(title, chosen.map(({id}) => id));
        const url = URL.createObjectURL(new Blob([data], {type:"application/json"}));
        const anchor = document.createElement("a");
        anchor.href = url; anchor.download = "jengaforge-stack.json"; anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setFeedback("Stack download started.");
      }}>Download stack</button>
    <div className="space-y-3 rounded border p-4">
      <label className="grid gap-1 text-sm font-semibold">Open stack JSON
        <input type="file" accept=".json,application/json" onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void readFile(file);
        }} />
      </label>
      {pending && <div className="space-y-2">
        <h2 className="font-semibold break-words">Open “{pending.title}”?</h2>
        <ol className="list-decimal pl-6 text-sm">{pending.steps.map((stage) => <li key={stage.id}>{stage.name}</li>)}</ol>
        <p className="text-sm">Opening this file will replace the current stack. The file is read on this device only.</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="rounded bg-black px-3 py-2 text-[#ffe600]" onClick={() => {
            setTitle(pending.title);
            setSteps(pending.steps.map(({id}) => id));
            setPending(null);
            setFeedback("Stack opened.");
          }}>Replace current stack</button>
          <button type="button" className="rounded border px-3 py-2" onClick={() => { setPending(null); setFeedback("Import cancelled."); }}>
            Cancel import
          </button>
        </div>
      </div>}
    </div>
    <p role="status">{feedback}</p>
  </section>;
}
