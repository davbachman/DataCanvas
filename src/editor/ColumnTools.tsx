import { useState } from "react";
import type { Column, Expr, Operation } from "../domain/model";
import { col } from "../domain/model";
import { bulkOperations,CURRENT } from "../domain/editing";
import { ExpressionEditor } from "./Expression";

export function ColumnOrder({columns,order,onChange}:{
  columns:Column[];order:string[];onChange:(value:string[])=>void;
}) {
  const ids=[...new Set([...order,...columns.map(c=>c.id)])].filter(id=>columns.some(c=>c.id===id));
  const move=(i:number,d:number)=>{
    const next=[...ids];
    next.splice(i+d,0,...next.splice(i,1));
    onChange(next);
  };
  return <details className="column-order">
    <summary>Reorder output columns</summary>
    {ids.map((id,i)=>{
      const name=columns.find(c=>c.id===id)!.name;
      return <div key={id}><span>{name}</span>
        <button aria-label={"Move "+name+" up"} disabled={!i} onClick={()=>move(i,-1)}>↑</button>
        <button aria-label={"Move "+name+" down"} disabled={i===ids.length-1} onClick={()=>move(i,1)}>↓</button>
      </div>;
    })}
    <button onClick={()=>onChange([])}>Restore input order</button>
  </details>;
}

export function BulkTransform({columns,onApply,onClose}:{
  columns:Column[];onApply:(steps:Operation[])=>void;onClose:()=>void;
}) {
  const [ids,setIds]=useState<string[]>([]);
  const [expr,setExpr]=useState<Expr>({kind:"call",fn:"sqrt",args:[col(CURRENT)]});
  const [suffix,setSuffix]=useState("_new");
  const [replace,setReplace]=useState(false);
  const [error,setError]=useState("");
  const selected=columns.filter(c=>ids.includes(c.id));
  return <div className="modal-backdrop">
    <section className="modal help-modal bulk" role="dialog" aria-modal="true" aria-label="Transform multiple columns">
      <h2>Transform multiple columns</h2>
      <p>Each selected field takes the place of “Current column”. The new steps appear at the end of the recipe and can be edited individually.</p>
      <div className="toolbar">
        <button onClick={()=>setIds(columns.map(c=>c.id))}>Select all</button>
        <button onClick={()=>setIds(columns.filter(c=>["decimal","integer"].includes(c.type)).map(c=>c.id))}>Numeric only</button>
        <button onClick={()=>setIds([])}>Clear</button>
      </div>
      <fieldset className="multi"><legend>Columns ({selected.length})</legend>
        {columns.map(c=><label key={c.id}><input type="checkbox" checked={ids.includes(c.id)}
          onChange={e=>setIds(e.target.checked?[...ids,c.id]:ids.filter(id=>id!==c.id))}/>{c.name}</label>)}
      </fieldset>
      <ExpressionEditor columns={[{id:CURRENT,name:"Current column",role:"quantitative",type:"decimal"},...columns]} value={expr} onChange={setExpr}/>
      <label className="check"><input type="checkbox" checked={replace} onChange={e=>setReplace(e.target.checked)}/>Replace selected fields and reuse their labels</label>
      {replace ? <p>Replaced fields get new IDs. Update any downstream references.</p> :
        <label className="field">New column suffix<input value={suffix} onChange={e=>setSuffix(e.target.value)}/></label>}
      <p>{selected.map(c=>c.name+" → "+c.name+(replace?"":suffix)).join(" · ")}</p>
      {error && <p role="alert" className="error-box">{error}</p>}
      <div className="toolbar">
        <button onClick={onClose}>Cancel</button>
        <button className="primary" disabled={!selected.length} onClick={()=>{
          try { onApply(bulkOperations(columns,ids,expr,suffix,replace)); }
          catch(e){ setError((e as Error).message); }
        }}>Add transformation steps</button>
      </div>
    </section>
  </div>;
}
