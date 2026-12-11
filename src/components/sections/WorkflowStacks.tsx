import { useState } from "react";
import type { ToolId } from "../../types/jenga";

const stages: {id: ToolId; name: string; goal: string}[] = [
  { id:"jengaprompts", name:"JengaPrompts", goal:"Write the objective and output requirements." },
  { id:"jengacontext", name:"JengaContext", goal:"Assemble and export reusable instructions." },
  { id:"vizprompts", name:"VizPrompts Studio", goal:"Prepare an editable visual brief." },
  { id:"jengaui", name:"JengaUI", goal:"Specify reusable design tokens." },
  { id:"thumbnailsafi", name:"Thumbnail Safi", goal:"Prepare a readable cover and export it." },
  { id:"postiflow", name:"PostiFlow", goal:"Track distribution without publishing automatically." },
];

export function WorkflowStacks({onSelect, title, setTitle, steps, setSteps}: {
  onSelect: (id: ToolId) => void;
  title: string;
  setTitle: (title: string) => void;
  steps: ToolId[];
  setSteps: React.Dispatch<React.SetStateAction<ToolId[]>>;
}) {
  const [feedback, setFeedback] = useState("");
  const chosen = steps.flatMap((id) => stages.filter((stage) => stage.id === id));

  return <section className="space-y-5">
    <header><h1 className="font-display text-3xl font-bold">Workflow Stacks</h1>
      <p className="mt-2 text-sm text-[#57564e]">Choose reusable steps from this workspace. Export your stack as JSON. Nothing is saved to the cloud or shared.</p>
    </header>
    <label className="grid gap-1 text-sm font-semibold">Stack name
      <input className="rounded border p-2" maxLength={80} placeholder="e.g. Video explainer"
        value={title} onChange={(event) => {setTitle(event.currentTarget.value); setFeedback("");}} />
    </label>
    <div className="grid gap-2 sm:grid-cols-2">
      {stages.map((stage) => <label key={stage.id} className="flex gap-2 rounded border p-3">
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
        const data = { version: 1, title: title.trim(), steps: chosen.map(({id, name, goal}) => ({id, name, goal})) };
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:"application/json"}));
        const anchor = document.createElement("a");
        anchor.href = url; anchor.download = "jengaforge-stack.json"; anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setFeedback("Stack download started.");
      }}>Download stack</button>
    <p role="status">{feedback}</p>
  </section>;
}
