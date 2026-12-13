import { validateOperation } from "../domain/operations";
import { normalizeColor } from "../domain/colors";
import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { openDB } from "idb";
import { type Bundle, CanvasError, validateProject } from "../domain/model";
import { validateBundle } from "../engine/core";
export function portableProject(bundle: Bundle, allowDrafts = true) {
  const project = structuredClone(bundle.project);
  let drafts = 0;
  for (const recipe of project.recipes)
    for (const op of recipe.operations) {
      try { validateOperation(op); }
      catch (error) {
        if (!allowDrafts) throw error;
        op.draft = true;
        drafts++;
      }
    }
  const bytes = packBundle({ project, assets: bundle.assets });
  // Exercise exactly the same archive limits and schema validation as File > Open.
  unpackBundle(bytes);
  return {bytes,drafts};
}
export function packBundle(bundle: Bundle): Uint8Array {
  return zipSync(
    {
      "manifest.json": strToU8(
        JSON.stringify(
          {
            ...bundle.project,
            charts: bundle.project.charts.map((c) => ({
              ...c,
              style: c.style?.background
                ? {
                    ...c.style,
                    background: normalizeColor(c.style.background, true),
                  }
                : c.style,
              layers: c.layers.map((l) => ({
                ...l,
                constantColor: l.constantColor
                  ? normalizeColor(l.constantColor)
                  : undefined,
              })),
            })),
          },
          null,
          2,
        ),
      ),
      ...bundle.assets,
    },
    { level: 6 },
  );
}
export function unpackBundle(bytes: Uint8Array): Bundle {
  if (bytes.length > 64 * 1024 * 1024)
    throw new CanvasError(
      "RESOURCE_LIMIT",
      "Archive exceeds 64 MiB compressed limit.",
    );
  let total = 0;
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, {
      filter: (f) => {
        if (
          f.name.startsWith("/") ||
          f.name.includes("\\") ||
          f.name.split("/").includes("..")
        )
          throw new CanvasError("VALIDATION", "Unsafe archive path");
        total += f.originalSize;
        if (total > 256 * 1024 * 1024)
          throw new CanvasError(
            "RESOURCE_LIMIT",
            "Archive exceeds 256 MiB decompressed limit",
          );
        return true;
      },
    });
  } catch (e) {
    throw e instanceof CanvasError
      ? e
      : new CanvasError("VALIDATION", "Invalid .datacanvas ZIP archive");
  }
  if (!files["manifest.json"])
    throw new CanvasError("VALIDATION", "Missing manifest.json");
  let value: unknown;
  try {
    value = JSON.parse(strFromU8(files["manifest.json"]));
  } catch {
    throw new CanvasError("VALIDATION", "Malformed project manifest");
  }
  const project = validateProject(value);
  delete files["manifest.json"];
  const bundle = { project, assets: files };
  validateBundle(bundle);
  return bundle;
}
export type Recovery = {bundle: Bundle; savedAt: number; key?: string};
// One recovery history per opened copy, separate from the portable project ID.
// Store assets once per source snapshot, including for full flight datasets.
const databaseV2 = () => openDB("data-canvas", 2, {
  upgrade(db,old) {
    if(old===0) {
      db.createObjectStore("projects");
      db.createObjectStore("settings");
    }
    db.createObjectStore("history");
    db.createObjectStore("assets");
  },
});
export async function autosave(bundle:Bundle, session=bundle.project.projectId) {
  const db=await databaseV2();
  const tx=db.transaction(["history","assets","settings"],"readwrite");
  const versions=tx.objectStore("history"), assets=tx.objectStore("assets");
  const refs: Record<string,string> = {};
  for(const source of bundle.project.sources) {
    const key=session+":"+source.fingerprint;
    refs[source.assetRef]=key;
    if(!(await assets.count(key))) await assets.put(bundle.assets[source.assetRef],key);
  }
  const prior = (await versions.get(session)) || [];
  const now=Date.now();
  const last=prior[0];
  if(last && JSON.stringify(last.project)===JSON.stringify(bundle.project)) prior.shift();
  const history=[{project:bundle.project,savedAt:now,refs},...prior].slice(0,12);
  const retained=new Set(history.flatMap(item=>Object.values(item.refs)));
  for(const item of prior.slice(11))
    for(const key of Object.values(item.refs) as string[])
      if(!retained.has(key)) await assets.delete(key);
  await versions.put(history,session);
  await tx.objectStore("settings").put({session},"current");
  await tx.done;
}
async function restore(session:string,version?:{savedAt:number;project:Bundle["project"]}):Promise<Bundle> {
  const db=await databaseV2();
  const versions = await db.get("history",session);
  const entry = version ? versions?.find((v:typeof version) => v?.savedAt === version.savedAt && v?.project.revision === version.project.revision) : versions?.[0];
  if (!entry) throw new Error("That recovery version has expired. Reopen the list and choose a more recent version.");
  const assets: Bundle["assets"]={};
  for(const [path,key] of Object.entries(entry.refs) as [string,string][])
    assets[path]=await db.get("assets",key);
  return {project:entry.project,assets};
}
export async function recover() {
  const db=await databaseV2();
  const id=await db.get("settings","current");
  if(!id) return null;
  if(typeof id==="string") return (await db.get("projects",id))?.bundle as Bundle|null;
  return restore(id.session);
}
export type RecoveryEntry = {title:string; key:string; savedAt:number; revision:number; load:()=>Promise<Bundle>};
export async function recoveries():Promise<RecoveryEntry[]> {
  const db=await databaseV2();
  const rows:RecoveryEntry[]=[];
  for(const key of await db.getAllKeys("history")) {
    const session=String(key);
    const versions=await db.get("history",key);
    versions.forEach((v:any,index:number)=>rows.push({
      title:v.project.title, revision:v.project.revision,key:session+":"+index,savedAt:v.savedAt,
      load:()=>restore(session,v),
    }));
  }
  for(const old of await db.getAll("projects") as Recovery[])
    rows.push({title:old.bundle.project.title,key:old.bundle.project.projectId,savedAt:old.savedAt,
      revision:old.bundle.project.revision,load:async()=>old.bundle});
  return rows;
}
export function download(
  name: string,
  data: BlobPart | Uint8Array,
  type = "application/octet-stream",
) {
  const blob = new Blob(
    [data instanceof Uint8Array ? new Uint8Array(data) : data],
    { type },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
