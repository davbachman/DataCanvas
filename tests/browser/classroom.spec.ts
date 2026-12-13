import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";
import {packBundle,unpackBundle} from "../../src/persistence/bundle";
import {example} from "../../src/examples";

test("heatmap cells use the measure and expose a complete statistical CSV",async({page})=>{
  const b=await example();
  b.project.charts=[{
    name:"Daily heat",id:"heat",inputRecipeId:"clean",layers:[
      {id:"cell",mark:"heatmap",x:"month",y:"region",color:"temperature",aggregate:"mean"}
    ],annotations:"",scales:{}
  }];
  b.project.reportItems=[];
  await page.goto("./");
  await expect(page.locator(".statusbar")).toContainText("Ready");
  await page.locator('input[accept=".datacanvas"]').setInputFiles({
    name:"heat.datacanvas",mimeType:"application/zip",buffer:Buffer.from(packBundle(b)),
  });
  await page.getByRole("button",{name:/Daily heat/}).click();
  await expect(page.locator(".statusbar")).toContainText("Ready");
  const cells=page.locator(".plot .mark-rect path");
  await expect(cells).toHaveCount(9);
  expect(await cells.evaluateAll(list=>new Set(list.map(cell=>cell.getAttribute("fill"))).size)).toBeGreaterThan(3);
  await page.getByRole("button",{name:"Statistical tables",exact:true}).click();
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:"Export statistics CSV"}).click();
  const csv=await readFile((await (await download).path())!,"utf8");
  expect(csv.split(/\r?\n/)).toHaveLength(10);
  expect(csv).toContain("mean of temperature_c");
});

test("narrow windows keep file and run controls, and incomplete steps reopen as drafts",async({page})=>{
  await page.setViewportSize({width:800,height:820});
  await page.goto("./");
  await expect(page.locator(".statusbar")).toContainText("Ready");
  await expect(page.getByRole("button",{name:"Run all outputs"})).toBeVisible();
  await page.getByText("File",{exact:true}).click();
  await expect(page.getByRole("button",{name:/Open project/})).toBeVisible();
  await page.getByText("File",{exact:true}).click();
  await page.getByRole("checkbox",{name:"Auto preview"}).uncheck();
  await page.getByRole("button",{name:"Project",exact:true}).click();
  await page.getByLabel("Search operations").fill("Keyed correction");
  await page.getByRole("button",{name:"Keyed correction",exact:true}).click();
  const download=page.waitForEvent("download");
  await page.keyboard.press("Control+s");
  const bytes=await readFile((await (await download).path())!);
  const project=unpackBundle(new Uint8Array(bytes)).project;
  expect(project.recipes.flatMap(r=>r.operations).find(o=>o.kind==="correction")?.draft).toBe(true);
  await page.locator('input[accept=".datacanvas"]').setInputFiles({name:"draft.datacanvas",mimeType:"application/zip",buffer:bytes});
  await expect(page.locator(".statusbar")).toContainText("failed output");
  await expect(page.locator(".blockly-host")).toContainText("Draft");
});
