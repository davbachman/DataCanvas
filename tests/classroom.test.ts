import {it,expect} from "vitest";
import {blankProject,column,lit,col,binary,type Bundle,type Chart,type Operation} from "../src/domain/model";
import {newOperation} from "../src/domain/operations";
import {bulkOperations, CURRENT, duplicateOperation, duplicateRecipe,duplicateChart} from "../src/domain/editing";
import {checkSubmission} from "../src/domain/submission";
import {portableProject,unpackBundle} from "../src/persistence/bundle";
import {createSource,defaultImport} from "../src/persistence/import";
import {nativeDB} from "../src/engine/native";
import {Engine,plainValue} from "../src/engine/core";
import {compareTables} from "../src/engine/queries";
import {run} from "../src/headless/api";
import {example} from "../src/examples";
import {extractChartTransformation} from "../src/charts/extract";
import {resolveChart} from "../src/charts/resolve";
import {markPredicate} from "../src/charts/selection";
import {tableCSV} from "../src/export/csv";
import {validateCodeExport,exportCode} from "../src/export/code";

async function fixture() {
  const bytes=new TextEncoder().encode("month,day,temp,when\n1,Mo,1,2020-01-01 01:00:00\n1,Mo,2,2020-01-01 02:00:00\n1,Tu,,2020-01-01 03:00:00\n2,Mo,4,2020-01-02 00:00:00\n");
  const {source}=await createSource("weather",bytes,{...defaultImport,missingTokens:[""]},[
    column("month","integer","m"),column("day","text","d"),column("temp","integer","t"),
    {...column("when","timestamp","w"),timeBasis:"wall",timeZone:"America/New_York"}]);
  const project=blankProject();
  project.sources=[source];
  project.recipes=[{name:"Rows",id:"rows",inputRef:{kind:"source",id:source.id},operations:[],rowMeaning:"observation"}];
  return {project,assets:{[source.assetRef]:bytes}} as Bundle;
}
const heat:Chart={name:"By cell",id:"heat",inputRecipeId:"rows",layers:[{mark:"heatmap",id:"cell",x:"m",y:"d",color:"t",aggregate:"mean"}],scales:{},annotations:""};

it("uses the heatmap measure, preserves both cell keys, and extracts the same values",async()=>{
  const b=await fixture();
  const db=await nativeDB();
  try {
    const engine=new Engine(db);
    await engine.run(b);
    const output=await resolveChart(engine,heat);
    const t=output.tables[0];
    expect(t.rowCount).toBe(3);
    const row=t.rows.find(r=>r.cell_stat===1.5)!;
    expect(row).toBeTruthy();
    expect(tableCSV(t)).toContain("1.5");
    const x=extractChartTransformation(heat);
    const filter=newOperation("filter",t.columns);
    filter.params.expression=markPredicate(heat,0,row);
    b.project.recipes.push(x.recipe,{...b.project.recipes[0],id:"clicked",operations:[filter]});
    const res=await engine.run(b);
    expect(res.tables.clicked.rowCount).toBe(2);
    const extracted=await resolveChart(engine,x.chart);
    const field=x.chart.layers[0].color!;
    expect(extracted.spec.layer[0].encoding.color.field).toBe(field);
    expect(extracted.tables[0].rows.map(r=>r[field])).toContain(1.5);
  } finally {await db.close()}
});
it("hidden Y cannot drop readings when extracting a count",async()=>{
  const b=await example();
  const chart=b.project.charts.find(c=>c.id==="monthly_chart")!;
  chart.facetColumn=undefined;
  chart.layers[0].mark="count";
  const extracted=extractChartTransformation(chart);
  b.project.recipes.push(extracted.recipe);
  const r=await run(b);
  expect(r.tables[extracted.recipe.id].rows.map(row=>plainValue(row[extracted.chart.layers[0].y!]))).toEqual([12,12,12]);
});
it("does not approve partial chart inputs or export partial runs",async()=>{
  const b=await fixture(), p=b.project;
  p.submission={enabled:true,required:[{kind:"chart",name:heat.name}]};
  p.charts=[heat];
  p.recipes[0].operations=["a","b"].map(id=>({...newOperation("select",p.sources[0].columns),id}));
  const result=await run(b,{stepRecipeId:"rows",stepCount:1});
  expect(checkSubmission(p,result).ready).toBe(false);
  expect(()=>validateCodeExport(b,result)).toThrow("Run all");
  expect((await run(b)).submission?.ready).toBe(true);
});
it("backs up incomplete settings as drafts without mutating the live project",async()=>{
  const b=await fixture();
  const op=newOperation("correction",b.project.sources[0].columns);
  b.project.recipes[0].operations.push(op);
  expect(()=>portableProject(b,false)).toThrow();
  const saved=portableProject(b);
  expect(saved.drafts).toBe(1);
  expect(unpackBundle(saved.bytes).project.recipes[0].operations[0].draft).toBe(true);
  expect(op.draft).toBeUndefined();
});
it("preserves timestamp metadata and separates absent cells from null measurements",async()=>{
  const b=await fixture();
  for(const fn of ["count_missing","mean"]) {
    const op:Operation={kind:"wider",version:1,id:"wide"+fn,params:{identifiers:["m"],namesId:"d",valuesId:"t",aggregate:fn,fill:-1}};
    b.project.recipes.push({...b.project.recipes[0],id:fn,operations:[op]});
  }
  b.project.recipes.push({...b.project.recipes[0],id:"earliest",operations:[{kind:"summarize",id:"summary",version:1,params:{groups:[],aggregates:[{fn:"min",id:"min",name:"first",columnId:"w"}]}}]});
  const r=await run(b);
  expect(r.errors).toEqual([]);
  expect(r.tables.earliest.columns[0]).toMatchObject({timeBasis:"wall",timeZone:"America/New_York"});
  const mean=r.tables.mean, counts=r.tables.count_missing;
  expect(mean.columns[1].type).toBe("decimal");
  const values=(table:typeof mean,m:number)=>table.columns.slice(1).map(c=>plainValue(table.rows.find(row=>plainValue(row.m)===m)![c.id]));
  expect(values(mean,1)).toEqual([1.5,null]);
  expect(values(mean,2)).toEqual([4,-1]);
  expect(values(counts,1)).toEqual([0,1]);
  expect(values(counts,2)).toEqual([0,-1]);
});
it("copies output identities and expands bulk expressions into executable steps",async()=>{
  const b=await fixture(), r=b.project.recipes[0],cols=b.project.sources[0].columns;
  for(const kind of ["rank","datetime"] as const) {
    const op=newOperation(kind,cols);
    const copy=duplicateOperation(op,cols);
    expect(copy.params.outputId).not.toBe(op.params.outputId);
    expect(copy.params.name).not.toBe(op.params.name);
  }
  expect(newOperation("join",cols).params.maxRows).toBeGreaterThanOrEqual(336776);
  r.operations=bulkOperations(cols,["m","t"],binary("+",col(CURRENT),lit(1)),"",true);
  b.project.recipes.push(duplicateRecipe(r,[r]));
  const updated={...heat,layers:[{...heat.layers[0],x:r.operations[0].params.columnId,color:r.operations[1].params.columnId}]};
  b.project.charts=[updated,duplicateChart(updated,[updated])];
  const saved=unpackBundle(portableProject(b,false).bytes);
  const result=await run(saved);
  expect(result.errors).toEqual([]);
  for(const recipe of saved.project.recipes) {
    const t=result.tables[recipe.id];
    expect(t.columns.map(c=>c.name)).toEqual(["month","day","temp","when"]);
    expect(t.rows.map(row=>plainValue(row[t.columns[2].id]))).toContain(null);
  }
  for(const lang of ["python","r"] as const) expect(exportCode(saved,result,lang).bytes.length).toBeGreaterThan(0);
});
it("matches unordered decimal results independent of row order",async()=>{
  const table=(await run(await fixture())).tables.rows;
  const left={...table,rowCount:2,columns:[column("v","decimal","v")],rows:[{v:1},{v:0}]};
  for(const values of [[0.5,1.5],[1.5,0.5]])
    expect(compareTables(left,{columns:["v"],rows:values.map(v=>({v}))},0.5).equal).toBe(true);
  const two={...left,columns:[...left.columns,column("z","decimal","z")],rows:[{v:0,z:0},{v:1,z:1}]};
  expect(compareTables(two,{columns:["v","z"],rows:[{v:0,z:1.5},{v:0.5,z:0}]},1).equal).toBe(true);
});
