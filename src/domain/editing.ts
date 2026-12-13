import { type Recipe, type Operation, type Column, type Expr, type Chart, col, uid } from "./model";
import { newOperation } from "./operations";

export function duplicateOperation(op: Operation, columns: Column[]) {
  const copy = structuredClone(op);
  copy.id = uid("op");
  const p = copy.params;
  const name = (s:string) => copyName(s,columns);
  if (["regex","datetime","rank"].includes(op.kind)) {
    p.outputId = uid("c");
    p.name = name(p.name);
  }
  if (op.kind === "split") {
    p.ids = p.ids.map(()=>uid("c"));
    p.names = p.names.map(name);
  }
  if (op.kind === "derive" || op.kind === "proportion") {
    p.columnId = uid("c");
    p.name = name(p.name);
  }
  if (op.kind === "summarize") for(const a of p.aggregates) a.id=uid("c");
  if (op.kind === "longer") {
    p.namesId=uid("c");
    p.valuesId=uid("c");
  }
  return copy;
}

function copyName(name:string, siblings:{name:string}[]) {
  let result = name+" copy", n=2;
  while(siblings.some(s=>s.name===result)) result=name+" copy "+n++;
  return result;
}

export function duplicateChart(chart: Chart, charts: Chart[]): Chart {
  const copy = structuredClone(chart);
  copy.id = uid("chart");
  copy.name = copyName(chart.name, charts);
  for (const l of copy.layers) l.id = uid("layer");
  return copy;
}

export function duplicateRecipe(recipe: Recipe, recipes: Recipe[]) {
  const copy = structuredClone(recipe);
  copy.id = uid("recipe");
  copy.name = copyName(recipe.name,recipes);
  // Explicit column identities are local to a relation. Implicit identities
  // from joins, pivots and proportions include the operation ID in their path.
  const prefixes: [string,string][] = [];
  const remap = (id:string) => prefixes.reduce((s,[from,to]) =>
    s.startsWith(from+"_") ? to+s.slice(from.length) : s.replaceAll("_"+from+"_", "_"+to+"_"), id);
  const visit = (obj:any) => {
    if (!obj || typeof obj !== "object") return;
    for (const [key,v] of Object.entries(obj)) {
      if (typeof v === "string" && ["columnId","namesId","valuesId","left","year","month","day","hour","minute"].includes(key))
        obj[key] = remap(v);
      else if (Array.isArray(v) && ["groups","columns","identifiers","order"].includes(key) && v.every(x=>typeof x==="string"))
        obj[key] = v.map(remap);
      else if (key!=="aliases" && key!=="rightColumns" && key!=="referenceColumns") visit(v);
    }
  };
  for(const op of copy.operations) {
    visit(op.params);
    const id=uid("op");
    if(["join","wider","proportion"].includes(op.kind)) prefixes.push([op.id,id]);
    op.id=id;
  }
  return copy;
}

export const CURRENT = "__current_column";
function substitute(e:Expr,id:string):Expr {
  const sub = (arg:Expr)=>substitute(arg,id);
  switch(e.kind) {
    case "column": return e.columnId === CURRENT ? col(id) : e;
    case "literal": return e;
    case "binary": return {...e,left:sub(e.left),right:sub(e.right)};
    case "unary": return {...e,arg:sub(e.arg)};
    case "call": return {...e,args:e.args.map(sub)};
    case "conditional": return {...e,when:sub(e.when),then:sub(e.then),otherwise:sub(e.otherwise)};
  }
}

/** Expand to ordinary blocks so students can inspect, edit and export each expression. */
export function bulkOperations(columns:Column[], ids:string[], expression:Expr, suffix:string, replace:boolean) {
  const selected = columns.filter(c=>ids.includes(c.id));
  if (!selected.length) throw new Error("Select at least one column.");
  const names = new Set(columns.map(c=>c.name));
  const derived = selected.map(c=>{
    const op=newOperation("derive",columns);
    const name=replace ? op.id+"_temporary" : c.name+suffix;
    if(names.has(name)) throw new Error("Choose a different suffix. The name "+name+" is already used.");
    names.add(name);
    op.params.name=name;
    op.params.expression=substitute(expression,c.id);
    return op;
  });
  if(!replace) return derived;
  const keep = newOperation("select",columns);
  keep.params.mode="drop";
  keep.params.columns=selected.map(c=>c.id);
  keep.params.order=columns.map(c=>{
    const i=selected.indexOf(c);
    return i<0 ? c.id : derived[i].params.columnId;
  });
  const rename=selected.map((c,i)=>{
    const op=newOperation("rename",columns);
    op.params={columnId:derived[i].params.columnId,name:c.name};
    return op;
  });
  return [...derived,keep,...rename];
}
