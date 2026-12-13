import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";
import {packBundle,unpackBundle} from "../../src/persistence/bundle";
import {example} from "../../src/examples";
import {teachingFixture} from "../fixtures/teaching";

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
  // Vega also draws a rectangle for the color legend. Only count data marks.
  const cells=page.locator(".plot .mark-rect.role-mark > path");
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

test("assignment progress verifies a reopened project and clears after a partial run",async({page})=>{
  const b=await teachingFixture();
  await page.goto("./");
  await expect(page.locator(".statusbar")).toContainText("Ready");
  await page.locator('input[accept=".datacanvas"]').setInputFiles({
    name:"progress.datacanvas",mimeType:"application/zip",buffer:Buffer.from(packBundle(b)),
  });
  const panel=page.locator(".assignment-progress");
  await expect(panel.locator("summary")).toContainText("2 / 2 ready");
  await panel.getByRole("button",{name:"Review submission"}).click();
  const dialog=page.getByRole("dialog",{name:"Assignment submission checklist"});
  await dialog.getByRole("button",{name:"Run and validate for submission"}).click();
  await expect(dialog).toContainText("Verified. The file reopens");
  await dialog.getByRole("button",{name:"Close",exact:true}).click();
  await panel.getByRole("button",{name:/Inspect required recipe 1/}).click();
  await page.locator(".step-button").click();
  await expect(page.locator(".statusbar")).toContainText("Step 1");
  await expect(panel.locator("summary")).not.toContainText("2 / 2 ready");
  await expect(panel).not.toContainText("Verified.");
});

test("opening a second copy of a starter keeps earlier versions of the first",async({page})=>{
  const starter=Buffer.from(packBundle(await example()));
  const open=()=>page.locator('input[accept=".datacanvas"]').setInputFiles({
    name:"starter.datacanvas",mimeType:"application/zip",buffer:starter,
  });
  await page.goto("./");
  const title=page.getByLabel("Project title");
  await expect(page.locator(".statusbar")).toContainText("Ready");
  await open();
  await expect(page.locator(".statusbar")).toContainText("Ready");
  await title.fill("First copy");
  await expect(page.locator(".recovery-status")).toContainText("Recovery saved");
  await title.fill("First copy revised");
  await expect(page.locator(".recovery-status")).toContainText("Recovery saved");
  await open();
  await expect(title).not.toHaveValue("First copy revised");
  await title.fill("Second copy");
  await expect(page.locator(".recovery-status")).toContainText("Recovery saved");
  await page.getByText("File",{exact:true}).click();
  await page.getByRole("button",{name:/Recover another draft/}).click();
  const versions=page.locator(".recovery-list");
  await expect(versions).toContainText("First copy revised");
  await expect(versions).toContainText("Second copy");
  await versions.getByRole("button",{name:/First copy · revision/}).click();
  await expect(title).toHaveValue("First copy");
  await expect(page.locator(".statusbar")).toContainText("Ready");
});
