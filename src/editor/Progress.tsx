import { completeRecipe } from "../domain/submission";
import type { Operation, Project } from "../domain/model";
import type { RunResult,StepResult,TableResult } from "../engine/core";

export function OutputProgress({project,result,checked,open,show,validation}:{
  project:Project; result?:RunResult; checked:Record<string,string>;
  open:(kind:string,id:string)=>void; show:()=>void; validation:string;
}){
  const config=project.submission;
  if(!config?.enabled || !config.required.length) return null;
  const entries=config.required.map(({kind,name})=>{
    const found=(kind==="chart"?project.charts:project.recipes).filter(o=>o.name===name);
    const item=found[0];
    const id=item && ("inputRecipeId" in item ? item.inputRecipeId : item.id);
    const failed = result && (
      result.errors.some(e => e.recipeId === id && (e.code !== "CHART" || (kind === "chart" && e.message.startsWith(name + " — ")))) ||
      result.steps[id]?.some(step=>step.after?.diagnostics.some(d=>d.severity==="required"))
    );
    const status=!item ? "Missing" : found.length>1 ? "Duplicate" :
      failed ? "Failed" :
      !completeRecipe(project,result,id) ? "Run needed" :
      kind==="chart" && checked[item.id]!==JSON.stringify(item) ? "Check chart" : "Ready";
    return {kind,name,item,status};
  });
  const done=entries.filter(e=>e.status==="Ready").length;
  return <details className="assignment-progress" open>
    <summary>Assignment · {done} / {entries.length} ready</summary>
    <progress value={done} max={entries.length} aria-label="Outputs ready"/>
    <div>{entries.map(({kind,name,item,status},i)=>
      <button key={i} disabled={!item} onClick={()=>open(kind,item.id)} title={kind+" · "+name+" · "+status}
        aria-label={"Inspect required "+kind+" "+(i+1)+" · "+status}>
        <span>{name || "Unnamed"}</span><small>{status}</small>
      </button>)}</div>
    <button onClick={show}>Review submission</button>
    {validation && <small role="status">{validation}</small>}
  </details>;
}
export function StepChanges({step,op}:{step:StepResult;op:Operation}) {
  if(!step.after) return null;
  const missing=(t:TableResult)=>t.profiles.reduce((n,p)=>n+p.missing,0);
  const format=(v:number)=>v.toLocaleString();
  const cells=[["Rows",step.before.rowCount,step.after.rowCount],["Columns",step.before.columns.length,step.after.columns.length],["Missing cells",missing(step.before),missing(step.after)]] as const;
  return <section className="step-changes" aria-label="Step changes">
    {cells.map(([label,start,end])=><div key={label}><span>{label}</span><strong>{format(start)} → {format(end)}</strong></div>)}
    {["summarize","wider","proportion"].includes(op.kind) && <div><span>Output groups</span><strong>{format(step.after.rowCount)}</strong></div>}
    {["rank","topk"].includes(op.kind) && <div><span>Groups</span><strong>{step.after.diagnostics.find(d=>d.message.startsWith("Groups retained"))?.message.replace("Groups retained ","")}</strong></div>}
  </section>;
}
