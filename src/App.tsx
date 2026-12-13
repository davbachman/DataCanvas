import { duplicateOperation, duplicateRecipe, duplicateChart } from "./domain/editing";
import { BulkTransform } from "./editor/ColumnTools";
import { OutputProgress, StepChanges } from "./editor/Progress";
import { completeRecipe, checkSubmission } from "./domain/submission";
import { tableCSV } from "./export/csv";
import { SubmissionChecklist } from "./editor/SubmissionChecklist";
import { CodeView } from "./editor/CodeView";
import { extractChartTransformation } from "./charts/extract";
import { useEffect, useRef, useState } from "react";
import {
  Play,
  StepForward,
  Square,
  Undo2,
  Redo2,
  Plus,
  Upload,
  Download,
  ChevronDown,
  ChevronRight,
  Table2,
  Layers,
  BarChart3,
  GitBranch,
  BookOpen,
  Code2,
  Search,
  Sun,
  Moon,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Maximize2,
  Minimize2,
  Check,
  AlertTriangle,
  HelpCircle,
  X,
  PanelLeft,
  Settings2,
  List,
  Blocks as BlocksIcon,
  RefreshCw,
} from "lucide-react";
import {
  type Bundle,
  type Project,
  type Recipe,
  type Source,
  type Ref,
  type Operation,
  type Column,
  type Chart,
  type Expr,
  blankProject,
  uid,
  col,
  lit,
  binary,
  validateProject,
  dependencies,
} from "./domain/model";
import { registry, newOperation, type OpKind } from "./domain/operations";
import { example, exampleInfo } from "./examples";
import {
  autosave,
  recover,
  recoveries,
  type RecoveryEntry,
  unpackBundle,
  download,
} from "./persistence/bundle";
import { parseAsset } from "./persistence/import";
import { WorkerClient } from "./engine/client";
import { type RunResult, type TableResult, displayValue } from "./engine/core";
import { Blocks, operationDetail } from "./editor/Blocks";
import { Configure, Text, Field, Select, RefSelect } from "./editor/Configure";
import { DataTable, Profiles } from "./editor/DataTable";
import { ImportDialog } from "./editor/ImportDialog";
import { ChartView } from "./charts/ChartView";
import { Overview } from "./editor/Overview";
import { Report } from "./editor/Report";
import { QueryView } from "./editor/QueryView";
import { quote, literal, storageCast } from "./compiler/expressions";
import { zipSync, strToU8 } from "fflate";
import {
  exportCode,
  validateCodeExport,
  type CodeLanguage,
} from "./export/code";
const categories = [
  "Choose",
  "Clean",
  "Derive",
  "Reshape",
  "Combine",
  "Summarize",
  "Checks",
];
export default function App() {
  const [bundle, setBundle] = useState<Bundle>(),
    [opening, setOpening] = useState(false),
    [selected, setSelected] = useState<{ kind: string; id: string }>({
      kind: "recipe",
      id: "clean",
    }),
    [operationId, setOperationId] = useState(""),
    [view, setView] = useState<
      "workspace" | "overview" | "report" | "sql" | "code"
    >("workspace"),
    [editor, setEditor] = useState("Blocks"),
    [inspector, setInspector] = useState("Configure"),
    [bottom, setBottom] = useState("After"),
    [search, setSearch] = useState(""),
    [result, setResult] = useState<RunResult>(),
    [status, setStatus] = useState("loading"),
    [progress, setProgress] = useState("Opening your canvas…"),
    [saveStatus, setSaveStatus] = useState("Opening recovery…"),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [exportingCode, setExportingCode] = useState(false),
    [bulk,setBulk]=useState(false),
    [validation,setValidation]=useState(""),
    [checkedCharts,setCheckedCharts]=useState<Record<string,string>>({}),
    [contributorRows,setContributorRows]=useState<any[]>([]),
    [auto, setAuto] = useState(true),
    [dark, setDark] = useState(false),
    [importFile, setImportFile] = useState<File>(),
    [replaceSource, setReplaceSource] = useState<Source>(),
    [showExamples, setShowExamples] = useState(false),
    [showRecovery, setShowRecovery] =
      useState<RecoveryEntry[]>(),
    [showHelp, setShowHelp] = useState(false),
    [submissionDialog, setSubmissionDialog] = useState<"settings" | "save">(),
    [maximized, setMaximized] = useState(false),
    [pane, setPane] = useState("Canvas"),
    [lineage, setLineage] = useState<string[]>([]),
    [rowSelected, setRowSelected] = useState<number>(),
    [historyVersion, setHistoryVersion] = useState(0),
    [stepCount, setStepCount] = useState(0),
    [insertAt, setInsertAt] = useState<number | null>(null),
    [tableHeight, setTableHeight] = useState(260);
  const session = useRef(uid("session"));
  const history = useRef<Bundle[]>([]),
    future = useRef<Bundle[]>([]),
    client = useRef<WorkerClient | undefined>(undefined),
    bundleRef = useRef<Bundle | undefined>(undefined),
    runSerial = useRef(0),
    fileInput = useRef<HTMLInputElement>(null),
    openInput = useRef<HTMLInputElement>(null);
  bundleRef.current = bundle;
  useEffect(() => {
    client.current = new WorkerClient();
    let active = true;
    recover()
      .catch(() => null)
      .then(async (saved) => {
        const b = saved || (await example());
        if (active) {
          setBundle(b);
          setSelected({
            kind: "recipe",
            id: String(
              b.project.viewState.selectedRecipe ||
                b.project.recipes[0]?.id ||
                "",
            ),
          });
          setOperationId(b.project.recipes[0]?.operations[0]?.id || "");
          setNotice(
            saved
              ? "Recovered your last local draft."
              : "Start with this editable example, or import your own table.",
          );
          setStatus("stale");
        }
      });
    return () => {
      active = false;
      client.current?.dispose();
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    if (!bundle) return;
    setSaveStatus("Saving recovery…");
    const key=session.current;
    const timer = setTimeout(() => {
      autosave(bundle,key)
        .then(() => setSaveStatus("Recovery saved"))
        .catch((e) => setSaveStatus("Recovery error: " + e.message));
    }, 400);
    return () => clearTimeout(timer);
  }, [bundle]);
  const schemaCache = useRef<RunResult | undefined>(undefined);
  if (result) schemaCache.current = result;
  const p = bundle?.project;
  const recipe = p?.recipes.find(
    (r) => selected.kind === "recipe" && r.id === selected.id,
  );
  const source = p?.sources.find(
    (s) => selected.kind === "source" && s.id === selected.id,
  );
  const chart = p?.charts.find(
    (c) => selected.kind === "chart" && c.id === selected.id,
  );
  const steps = recipe ? result?.steps[recipe.id] || [] : [];
  const op = recipe?.operations.find((o) => o.id === operationId);
  const step = steps.find((s) => s.operationId === operationId);
  const table =
    selected.kind === "source"
      ? result?.tables[selected.id]
      : operationId === "@input" && recipe
        ? result?.tables[recipe.inputRef.id]
        : step?.after ||
          (!operationId ? result?.tables[selected.id] : undefined);
  const before = step?.before || (recipe && result?.tables[recipe.inputRef.id]);
  const columns =
    step?.before.columns ||
    before?.columns ||
    schemaCache.current?.steps[recipe?.id || ""]?.find(
      (s) => s.operationId === operationId,
    )?.before.columns ||
    (recipe
      ? p?.sources.find((s) => s.id === recipe.inputRef.id)?.columns
      : source?.columns) ||
    [];
  const getColumns = (ref: Ref): Column[] =>
    result?.tables[ref.id]?.columns ||
    schemaCache.current?.tables[ref.id]?.columns ||
    p?.sources.find((s) => s.id === ref.id)?.columns ||
    [];
  function commit(next: Bundle, semantic = true) {
    if (bundleRef.current) {
      history.current.push(bundleRef.current);
      if (history.current.length > 100) history.current.shift();
    }
    future.current = [];
    setHistoryVersion((v) => v + 1);
    setValidation("");
    if (!semantic && status==="running" && submissionDialog) {
      runSerial.current++;
      client.current?.cancel();
      setStatus("stale");
      setProgress("The project changed. Validate again.");
    }
    if (semantic) {
      setLineage([]);
      setCheckedCharts({});
      next = {
        ...next,
        project: {
          ...next.project,
          revision: (bundleRef.current?.project.revision || 0) + 1,
        },
      };
      runSerial.current++;
      client.current?.invalidate();
      setStatus("stale");
      setProgress("Edits pending · results are stale");
      setResult(undefined);
      setStepCount(0);
    }
    setBundle(next);
  }
  function edit(update: (draft: Project) => void, semantic = true) {
    if (!bundleRef.current) return;
    const project = structuredClone(bundleRef.current.project);
    update(project);
    commit({ ...bundleRef.current, project }, semantic);
  }
  function changeRecipe(update: (r: Recipe) => void) {
    if (!recipe) return;
    const next = structuredClone(recipe);
    update(next);
    const semantics = (r: Recipe) =>
      JSON.stringify({
        inputRef: r.inputRef,
        operations: r.operations.map(
          ({ id, kind, version, params, draft }) => ({
            id,
            kind,
            version,
            params,
            draft,
          }),
        ),
      });
    const semantic = semantics(recipe) !== semantics(next);
    edit((p) => {
      p.recipes = p.recipes.map((r) => (r.id === recipe.id ? next : r));
    }, semantic);
    if (!semantic && result?.tables[recipe.id])
      setResult({
        ...result,
        tables: {
          ...result.tables,
          [recipe.id]: {
            ...result.tables[recipe.id],
            rowMeaning: next.rowMeaning,
          },
        },
      });
  }
  function undo(redo = false) {
    const stack = redo ? future.current : history.current;
    const prev = stack.pop();
    if (!prev || !bundleRef.current) return;
    (redo ? history.current : future.current).push(bundleRef.current);
    setValidation("");
    setCheckedCharts({});
    setLineage([]);
    setStepCount(0);
    if (![...prev.project.sources,...prev.project.recipes,...prev.project.charts].some(item=>item.id===selected.id)) {
      setSelected(prev.project.recipes.length ? {kind:"recipe",id:prev.project.recipes[0].id} : {kind:"source",id:prev.project.sources[0]?.id || ""});
      setOperationId("");
    }
    runSerial.current++;
    client.current?.invalidate();
    setBundle({
      ...prev,
      project: {
        ...prev.project,
        revision: (bundleRef.current.project.revision || 0) + 1,
      },
    });
    setStatus("stale");
    setProgress("Edits pending · results are stale");
    setResult(undefined);
    setHistoryVersion((v) => v + 1);
  }
  async function loadBundle(next: Bundle) {
    try {
      validateProject(next.project);
      if (bundleRef.current) await autosave(bundleRef.current,session.current).catch(e=>setNotice("Could not save recovery. "+e.message));
      session.current = uid("session");
      history.current = [];
      setLineage([]);
      setBulk(false);
      setAuto(true);
      setValidation("");
      setCheckedCharts({});
      future.current = [];
      runSerial.current++;
      client.current?.invalidate();
      client.current?.cancel();
      setBundle(next);
      const openingChart = next.project.charts.find(
        (c) => c.id === next.project.viewState.selectedChart,
      );
      setSelected(
        openingChart
          ? { kind: "chart", id: openingChart.id }
          : {
              kind: next.project.recipes.length ? "recipe" : "source",
              id:
                next.project.recipes[0]?.id ||
                next.project.sources[0]?.id ||
                "",
            },
      );
      setOperationId(next.project.recipes[0]?.operations[0]?.id || "");
      setView("workspace");
      setPane("Canvas");
      setInspector("Configure");
      setStatus("stale");
      setProgress("Project opened · awaiting execution");
      schemaCache.current = undefined;
      setResult(undefined);
      setError("");
      setStepCount(0);
      setShowExamples(false);
      setShowRecovery(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const autoRunTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const large = !!bundle && Object.values(bundle.assets).some(bytes=>bytes.byteLength>=5*1024*1024);
  async function run(mode: "all" | "selected" | "step" | "validate" | "preview" = "selected") {
    clearTimeout(autoRunTimer.current);
    const b = bundleRef.current;
    if (!b || !client.current) return;
    const serial = ++runSerial.current;
    client.current.invalidate();
    setStatus("running");
    setResult(undefined);
    setValidation("");
    setCheckedCharts({});
    setLineage([]);
    setError("");
    setProgress(
      mode === "step"
        ? "Resolving prerequisites before stepping…"
        : "Starting DuckDB worker…",
    );
    const count =
      mode === "step"
        ? Math.min(stepCount + 1, recipe?.operations.length || 0)
        : undefined;
    if (mode === "step") setStepCount(count!);
    try {
      if(mode==="validate") {
        setProgress("Checking the portable project and recomputing all outputs…");
        client.current.cancel();
      }
      const r: RunResult = await client.current.request(
        "run",
        {
          bundle: b,
          validate: mode === "validate",
          options: {
            ...(mode==="preview" && large ? {previewRows:40} : {}),
            ...(["all","validate"].includes(mode) || (mode==="preview" && !large)
              ? {}
              : recipe
                ? { outputIds: [recipe.id] }
                : chart
                  ? { outputIds: [chart.id] }
                  : {}),
            ...(mode === "step" && recipe
              ? { stepRecipeId: recipe.id, stepCount: count }
              : {}),
          },
        },
        setProgress,
      );
      if (serial !== runSerial.current) return;
      if (mode==="validate" || mode==="all" || b.project.submission?.enabled) {
        const checked:Record<string,string>={};
        r.charts=[];
        for(const c of b.project.charts) {
          if(!completeRecipe(b.project,r,c.inputRecipeId)) continue;
          if(mode!=="all" && mode!=="validate" && !b.project.submission?.required.some(item=>item.kind==="chart" && item.name===c.name)) continue;
          try {
            setProgress("Computing chart · " + c.name);
            const resolved=await client.current.request("chart",{chart:c});
            if(serial!==runSerial.current) return;
            r.charts.push({id:c.id,authored:resolved.authored});
            checked[c.id]=JSON.stringify(c);
          } catch(e) {
            if(serial!==runSerial.current) return;
            r.status="failed";
            r.errors.push({recipeId:c.inputRecipeId,code:"CHART",message:c.name+" — "+(e as Error).message});
          }
        }
        if (serial!==runSerial.current) return;
        setCheckedCharts(checked);
        if(mode==="validate"){
          const report=checkSubmission(b.project,r);
          const valid=r.status==="ready" && report.ready && !r.diagnostics.some(d=>d.severity==="required");
          setValidation(valid ? "Verified. The file reopens and all outputs recomputed successfully." :
            "Needs attention. "+(report.issues[0]?.message || r.errors[0]?.message || "Check the required data checks."));
        }
      }
      setResult(r);
      setStatus(r.status);
      setProgress(
        r.status === "ready"
          ? `${mode === "step" ? `Step ${count} · prerequisites resolved · ` : ""}Ready · ${Math.round(r.elapsedMs)} ms`
          : `${r.errors.length} blocked or failed output${r.errors.length === 1 ? "" : "s"}`,
      );
      if (mode === "step" && recipe && count)
        setOperationId(recipe.operations[count - 1].id);
    } catch (e) {
      if (serial !== runSerial.current) return;
      if(mode==="validate") setValidation("Validation failed. "+(e as Error).message);
      setStatus((e as Error).message === "Canceled" ? "canceled" : "failed");
      setProgress((e as Error).message === "Canceled" ? "Canceled" : "Execution failed. Check the error details.");
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    if (!bundle || !auto) return;
    autoRunTimer.current = setTimeout(() => run("preview"), large ? 1500 : 650);
    return () => clearTimeout(autoRunTimer.current);
  }, [bundle?.project.projectId, bundle?.project.revision, bundle?.assets, auto]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (opening) return;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(
        (e.target as HTMLElement)?.tagName,
      );
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        savePortable();
      }
      if (!typing && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo(e.shiftKey);
      }
      if (!typing && (e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        run("selected");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [bundle, recipe, stepCount, opening]);
  function savePortable() {
    const current = bundleRef.current;
    if (!current) return;
    if (current.project.submission?.enabled) setSubmissionDialog("save");
    else void downloadPortable();
  }
  async function downloadPortable() {
    const current=bundleRef.current;
    if(!current) return;
    const saver = new WorkerClient();
    try {
      const {bytes,drafts}=await saver.request("portable",{bundle:current,allowDrafts:true});
      if (current!==bundleRef.current) throw new Error("Project changed during save. Save the current version again.");
      download(current.project.title+".datacanvas",bytes);
      setSubmissionDialog(undefined);
      setNotice(drafts ? "Saved with "+drafts+" unfinished draft steps. Complete them before submission." : "Portable project saved and checked for reopening.");
    } catch(e) {
      setSubmissionDialog(undefined);
      setError("Could not save a reopenable project. "+(e as Error).message);
    } finally {
      saver.dispose();
    }
  }
  function open(kind: string, id: string) {
    setSelected({ kind, id });
    setOperationId("");
    setView("workspace");
    setRowSelected(undefined);
    setPane("Canvas");
    setStepCount(0);
  }
  function addRecipe(ref?: Ref) {
    if (!p) return;
    const inputRef =
      ref ||
      (selected.kind === "source" || selected.kind === "recipe"
        ? { kind: selected.kind as Ref["kind"], id: selected.id }
        : p.sources[0]
          ? { kind: "source" as const, id: p.sources[0].id }
          : undefined);
    if (!inputRef) {
      fileInput.current?.click();
      return;
    }
    const id = uid("recipe");
    edit((p) =>
      p.recipes.push({
        id,
        name: "New recipe",
        inputRef,
        operations: [],
        rowMeaning: "",
      }),
    );
    open("recipe", id);
  }
  function addOperation(kind: OpKind, index?: number) {
    if (!recipe) return;
    const boundary = index ?? insertAt ?? recipe.operations.length;
    const inputCols =
      boundary === 0
        ? getColumns(recipe.inputRef)
        : steps[boundary - 1]?.after?.columns ||
          result?.tables[recipe.id]?.columns ||
          columns;
    const operation = newOperation(
      kind,
      inputCols,
      p?.sources.find((s) => s.id !== recipe.inputRef.id)?.id ||
        p?.sources[0]?.id,
    );
    changeRecipe((r) => r.operations.splice(boundary, 0, operation));
    setOperationId(operation.id);
    setInspector("Configure");
    setInsertAt(null);
    setPane("Inspector");
  }
  function mutateOp(action: string) {
    if (!op || !recipe) return;
    const index = recipe.operations.findIndex((o) => o.id === op.id);
    if (action === "delete") {
      changeRecipe((r) => r.operations.splice(index, 1));
      setOperationId("");
    } else if (action === "duplicate") {
      const copy = duplicateOperation(op,step?.after?.columns || columns);
      changeRecipe((r) => r.operations.splice(index + 1, 0, copy));
      setOperationId(copy.id);
    } else {
      const target = index + (action === "up" ? -1 : 1);
      if (target >= 0 && target < recipe.operations.length)
        changeRecipe((r) => {
          [r.operations[index], r.operations[target]] = [
            r.operations[target],
            r.operations[index],
          ];
        });
    }
  }
  function extractPrefix() {
    if (!recipe || !op) return;
    const index = recipe.operations.findIndex((o) => o.id === op.id),
      id = uid("recipe");
    edit((p) => {
      const r = p.recipes.find((r) => r.id === recipe.id)!;
      p.recipes.push({
        id,
        name: r.name + " · shared prefix",
        inputRef: r.inputRef,
        operations: r.operations.slice(0, index + 1),
        rowMeaning: r.rowMeaning,
      });
      r.inputRef = { kind: "recipe", id };
      r.operations = r.operations.slice(index + 1);
    });
    setOperationId("");
    setNotice(
      "Prefix extracted as a named recipe. Downstream IDs are preserved.",
    );
  }
  function visualize() {
    if (!recipe || !p) return;
    const cols = result?.tables[recipe.id]?.columns || columns;
    const id = uid("chart");
    const x = cols.find((c) => c.role !== "quantitative") || cols[0],
      y = cols.find((c) => c.role === "quantitative");
    edit(
      (p) =>
        p.charts.push({
          id,
          name: recipe.name + " · chart",
          inputRecipeId: recipe.id,
          layers: [
            { id: uid("layer"), mark: y ? "bar" : "count", x: x?.id, y: y?.id },
          ],
          scales: { zero: true },
          annotations: "",
        }),
      false,
    );
    open("chart", id);
  }
  async function exportTable() {
    try {
      if (!p || !result || !result.tables[selected.id] ||
        (recipe && !completeRecipe(p,result,recipe.id)))
        throw new Error(chart ? "Use Export statistics CSV on the chart’s Statistical tables tab." : "Run the complete current recipe before exporting.");
      const generation=client.current!.generation;
      const t: TableResult = await client.current!.request("table", {tableId:selected.id});
      if(generation!==client.current!.generation || bundleRef.current!==bundle) throw new Error("The project changed. Run again before exporting.");
      const csv=tableCSV(t);
      download(
        (recipe?.name || source?.name || "table") + ".csv",
        csv,
        "text/csv",
      );
      download(
        "data-dictionary.json",
        JSON.stringify(
          {
            rowMeaning: t.rowMeaning,
            columns: t.columns,
            notes:
              "CSV represents missing as an unquoted empty field; blank text is quoted. Categorical values are not encoded for machine learning. Use the project or typed runner result to retain exact types.",
          },
          null,
          2,
        ),
        "application/json",
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function exportSQL() {
    if (!bundle) return;
    try {
      validateCodeExport(bundle,result);
    } catch(e) {
      setError((e as Error).message);
      return;
    }
    let setup =
      "-- DuckDB SQL. Import the included immutable assets using the saved import settings.\n-- This export registers typed source tables with stable physical column names.\n";
    for (const s of p!.sources) {
      const parsed = parseAsset(bundle.assets[s.assetRef], s.importSpec);
      const types: any = {
        text: "VARCHAR",
        integer: "BIGINT",
        decimal: "DOUBLE",
        boolean: "BOOLEAN",
        date: "DATE",
        timestamp: "TIMESTAMP",
      };
      setup += `CREATE TABLE ${quote("source_" + s.id)} (${s.columns.map((c) => `${quote(c.id)} ${types[c.type]}`).join(",")}, "__rid" VARCHAR, "__lineage" VARCHAR[]);\n`;
      for (let i = 0; i < parsed.rows.length; i += 500)
        setup += `INSERT INTO ${quote("source_" + s.id)} VALUES ${parsed.rows
          .slice(i, i + 500)
          .map(
            (row, j) =>
              `(${[...row.map((v, k) => (s.columns[k].type === "text" ? literal(v) : storageCast(literal(v), s.columns[k].type))), literal(`${s.id}:${i + j + 1}`), `[${literal(`${s.id}:${i + j + 1}`)}]`].join(",")})`,
          )
          .join(",")};\n`;
    }
    download(
      p!.title + " SQL.zip",
      zipSync({
        "analysis.sql": strToU8(setup + "\n" + result!.sql),
        "manifest.json": strToU8(JSON.stringify(p, null, 2)),
        ...bundle.assets,
      }),
    );
  }
  async function exportAnalysis(language: CodeLanguage) {
    if (!bundle) return;
    try {
      validateCodeExport(bundle, result);
      setExportingCode(true);
      const generation = client.current!.generation;
      const sources: Record<string, TableResult> = {};
      for (const source of bundle.project.sources)
        sources[source.id] = await client.current!.request("table", {
          tableId: source.id,
        });
      if (
        bundleRef.current !== bundle ||
        client.current!.generation !== generation
      )
        throw new Error(
          "The project changed while preparing the export. Run all outputs and export again.",
        );
      const exported = exportCode(bundle, result, language, sources);
      download(
        `${bundle.project.title} ${language === "python" ? "Python" : "R"}.zip`,
        exported.bytes,
        "application/zip",
      );
      setNotice(
        `Exported ${language === "python" ? "Python / pandas" : "R / tidyverse"} code and full source data. ${exported.sqlSteps} steps use DuckDB SQL; see the included README and coverage.json. Charts are not translated into plotting code.`,
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setExportingCode(false);
    }
  }
  function showContributors(ids: string[]) {
    setLineage([...new Set(ids)]);
    setBottom("Contributing records");
    setMaximized(false);
  }
  function extractChart(c: Chart) {
    try {
      const extracted = extractChartTransformation(c);
      edit((p) => {
        p.recipes.push(extracted.recipe);
        p.charts = p.charts.map((chart) =>
          chart.id === c.id ? extracted.chart : chart,
        );
      });
      setNotice(
        "Chart transformation extracted with explicit missing-value policy and bin boundaries.",
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(()=>{
    setContributorRows([]);
    if(!lineage.length || !bundle || !result) return;
    let active=true;
    client.current!.request("contributors",{ids:lineage}).then(groups=>{
      if(active) setContributorRows(groups.map((g:any)=>({...g,source:bundle.project.sources.find(s=>s.id===g.id)})).filter((g:any)=>g.source));
    }).catch(e=>{if(active && e.message!=="Canceled")setError(e.message)});
    return ()=>{active=false};
  },[lineage,bundle?.assets,result]);
  if (!bundle || !p)
    return (
      <div className="loading-screen">
        <div className="brand-mark">▦</div>
        <h1>Data Canvas</h1>
        <p>Opening your local workspace…</p>
      </div>
    );
  const stateLabel =
    status === "ready"
      ? "Ready"
      : status === "running"
        ? "Running"
        : status === "stale"
          ? "Stale"
          : status === "canceled"
            ? "Canceled"
            : status === "failed"
              ? "Needs attention"
              : "Starting";
  return (
    <div className={"app " + (dark ? "dark" : "")} inert={opening}>
      <header className="topbar">
        <button
          className="brand"
          onClick={() => setShowExamples(true)}
          aria-label="Data Canvas examples"
        >
          <span className="brand-mark">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>Data Canvas</span>
          <span className="beta-label">LOCAL FIRST</span>
        </button>
        <div className="top-divider" />
        <input
          className="project-title"
          aria-label="Project title"
          value={p.title}
          onChange={(e) =>
            edit((p) => {
              p.title = e.target.value;
            }, false)
          }
        />
        <nav className="menus">
          <details>
            <summary>
              File <ChevronDown size={12} />
            </summary>
            <div className="menu-popover">
              <button
                onClick={() =>
                  loadBundle({ project: blankProject(), assets: {} })
                }
              >
                New project
              </button>
              <button onClick={() => openInput.current?.click()}>
                Open project…
              </button>
              <button
                onClick={() => {
                  setReplaceSource(undefined);
                  fileInput.current?.click();
                }}
              >
                Import data…
              </button>
              <button onClick={savePortable}>
                Save portable project <kbd>⌘ S</kbd>
              </button>
              <button onClick={() => setSubmissionDialog("settings")}>
                Assignment submission checklist…
              </button>
              <hr />
              <button onClick={()=>{setSubmissionDialog("save");void run("validate");}}>
                  Run and validate for submission
                </button>
                <button onClick={exportTable}>
                Export clean CSV + dictionary
              </button>
              <button onClick={exportSQL}>Export SQL + source assets</button>
              <button
                onClick={() => exportAnalysis("r")}
                disabled={status === "running" || exportingCode}
              >
                Export R / tidyverse + source assets
              </button>
              <button
                onClick={() => exportAnalysis("python")}
                disabled={status === "running" || exportingCode}
              >
                Export Python / pandas + source assets
              </button>
              <hr />
              <button onClick={() => setShowExamples(true)}>
                Example projects
              </button>
              <button
                onClick={() =>
                  recoveries()
                    .then(setShowRecovery)
                    .catch((e) => setError(e.message))
                }
              >
                Recover another draft…
              </button>
            </div>
          </details>
          <details>
            <summary>
              Edit <ChevronDown size={12} />
            </summary>
            <div className="menu-popover">
              <button disabled={!history.current.length} onClick={() => undo()}>
                Undo
              </button>
              <button
                disabled={!future.current.length}
                onClick={() => undo(true)}
              >
                Redo
              </button>
              <button disabled={!op} onClick={() => mutateOp("duplicate")}>
                Duplicate operation
              </button>
              <button disabled={!op} onClick={() => mutateOp("delete")}>
                Delete operation
              </button>
            </div>
          </details>
        </nav>
        <div className="top-actions">
          <button
            className="icon-button"
            title="Undo"
            aria-label="Undo"
            disabled={!history.current.length}
            onClick={() => undo()}
          >
            <Undo2 size={17} />
          </button>
          <button
            className="icon-button"
            title="Redo"
            aria-label="Redo"
            disabled={!future.current.length}
            onClick={() => undo(true)}
          >
            <Redo2 size={17} />
          </button>
          <div className="top-divider" />
          <button
            className="step-button"
            onClick={() => run("step")}
            disabled={!recipe || status === "running"}
          >
            <StepForward size={16} />
            Step
          </button>
          {status === "running" ? (
            <button
              className="run-button"
              onClick={() => {
                runSerial.current++;
                client.current?.invalidate();
                client.current?.cancel();
                setStatus("canceled");
                setResult(undefined);
                setProgress("Canceled · your project is preserved");
              }}
            >
              <Square size={14} />
              Cancel
            </button>
          ) : (
            <button className="run-button" onClick={() => run("selected")}>
              <Play size={15} fill="currentColor" />
              Run
            </button>
          )}
          <button
            className="icon-button run-all"
            aria-label="Run all outputs"
            title="Run all outputs"
            onClick={() => run("all")}
          >
            <RefreshCw size={15} />
          </button>
          <button
            className="icon-button"
            aria-label="Toggle theme"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            className="icon-button"
            aria-label="Help"
            onClick={() => setShowHelp(true)}
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </header>
      <div className="subbar">
        <div className="workspace-tabs">
          <button
            className={view === "workspace" ? "active" : ""}
            onClick={() => setView("workspace")}
          >
            <Layers size={15} />
            Workspace
          </button>
          <button
            className={view === "overview" ? "active" : ""}
            onClick={() => setView("overview")}
          >
            <GitBranch size={15} />
            Dependencies
          </button>
          <button
            className={view === "sql" ? "active" : ""}
            onClick={() => setView("sql")}
          >
            <Code2 size={15} />
            SQL workspace
          </button>
          <button
            className={view === "code" ? "active" : ""}
            onClick={() => setView("code")}
          >
            <Code2 size={15} />
            Code exports
          </button>
          <button
            className={view === "report" ? "active" : ""}
            onClick={() => setView("report")}
          >
            <BookOpen size={15} />
            Report
          </button>
        </div>
        <div className="recovery-status">
          <span className={"status-dot " + status} />
          <span>{stateLabel}</span>
          <span className="sub-divider">/</span>
          <Check size={13} />
          <span>{saveStatus}</span>
        </div>
      </div>
      <div className="mobile-panes">
        {["Project", "Canvas", "Inspector"].map((name) => (
          <button
            key={name}
            className={pane === name ? "active" : ""}
            onClick={() => setPane(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="workbench" data-pane={pane}>
        <aside className="sidebar">
          <div className="sidebar-top">
            <span className="eyebrow">PROJECT LIBRARY</span>
            <button
              className="icon-button"
              aria-label="Import data"
              onClick={() => {
                setReplaceSource(undefined);
                fileInput.current?.click();
              }}
            >
              <Plus size={17} />
            </button>
          </div>
          <OutputProgress project={p} result={result} checked={checkedCharts} open={open}
              validation={validation} show={()=>setSubmissionDialog("save")}/>
            <div className="project-tree">
            <div className="tree-group">
              <h3>
                <Table2 size={14} />
                Sources <span>{p.sources.length}</span>
              </h3>
              {p.sources.map((s) => (
                <button
                  key={s.id}
                  className={
                    "tree-item " +
                    (selected.id === s.id && view === "workspace"
                      ? "active"
                      : "")
                  }
                  onClick={() => open("source", s.id)}
                >
                  <span className="tree-glyph source">▦</span>
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
            <div className="tree-group">
              <h3>
                <Layers size={14} />
                Recipes <span>{p.recipes.length}</span>
                <button
                  aria-label="New recipe"
                  className="icon-button"
                  onClick={() => addRecipe()}
                >
                  <Plus size={13} />
                </button>
              </h3>
              {p.recipes.map((r) => (
                <button
                  key={r.id}
                  className={
                    "tree-item " +
                    (selected.id === r.id && view === "workspace"
                      ? "active"
                      : "")
                  }
                  onClick={() => open("recipe", r.id)}
                >
                  <span className="tree-glyph recipe">≋</span>
                  <span>{r.name}</span>
                  {result?.errors.some((e) => e.recipeId === r.id) && (
                    <AlertTriangle size={13} />
                  )}
                </button>
              ))}
            </div>
            <div className="tree-group">
              <h3>
                <BarChart3 size={14} />
                Charts <span>{p.charts.length}</span>
              </h3>
              {p.charts.map((c) => (
                <button
                  key={c.id}
                  className={
                    "tree-item " +
                    (selected.id === c.id && view === "workspace"
                      ? "active"
                      : "")
                  }
                  onClick={() => open("chart", c.id)}
                >
                  <span className="tree-glyph chart">▥</span>
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="toolbox">
            <div className="sidebar-top">
              <span className="eyebrow">OPERATION TOOLBOX</span>
              <span className="key-hint">+</span>
            </div>
            <label className="search-box">
              <Search size={15} />
              <input
                aria-label="Search operations"
                placeholder="Find an operation…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            {insertAt !== null && (
              <p className="insert-notice">
                Insert at boundary {insertAt}{" "}
                <button
                  aria-label="Cancel insertion"
                  onClick={() => setInsertAt(null)}
                >
                  ×
                </button>
              </p>
            )}
            {categories.map((category) => (
              <details
                key={category}
                open={search ? true : undefined}
                className="tool-category"
              >
                <summary>
                  <span
                    className="category-dot"
                    style={{
                      background: Object.values(registry).find(
                        (o) => o.category === category,
                      )?.color,
                    }}
                  />
                  {category}
                  <ChevronRight size={13} />
                </summary>
                {Object.entries(registry)
                  .filter(
                    ([_, def]) =>
                      def.category === category &&
                      (!search ||
                        [def.label, def.description]
                          .join(" ")
                          .toLowerCase()
                          .includes(search.toLowerCase())),
                  )
                  .map(([kind, def]) => (
                    <button
                      className="tool-item"
                      key={kind}
                      disabled={!recipe}
                      onClick={() => addOperation(kind as OpKind)}
                    >
                      <Plus size={13} />
                      {def.label}
                    </button>
                  ))}
              </details>
            ))}
            <p className="tool-hint">
              Choose a recipe, then click to add.
              <br />
              Drag blocks to snap and reorder.
            </p>
          </div>
          <button
            className="examples-button"
            onClick={() => setShowExamples(true)}
          >
            <BookOpen size={16} />
            <span>
              Explore an example<small>Small data. Useful questions.</small>
            </span>
            <ChevronRight size={16} />
          </button>
          <div className="privacy-note">
            <span>◉</span>No account. No upload. Your data stays here.
          </div>
        </aside>
        <main className={"main-area " + (maximized ? "table-maximized" : "")}>
          {error && (
            <div className="global-alert" role="alert">
              <AlertTriangle size={16} />
              <span>{error}</span>
              <button aria-label="Dismiss error" onClick={() => setError("")}>
                <X size={15} />
              </button>
            </div>
          )}
          {notice && (
            <div className="notice">
              <span>{notice}</span>
              <button aria-label="Dismiss notice" onClick={() => setNotice("")}>
                <X size={14} />
              </button>
            </div>
          )}
          {view === "code" ? (
            <CodeView project={p} result={result} />
          ) : view === "overview" ? (
            <Overview
              project={p}
              onOpen={open}
              onInspect={(r) => {
                open(r.kind, r.id);
                setBottom("After");
              }}
            />
          ) : view === "report" ? (
            <Report
              project={p}
              client={client.current!}
              result={result}
              onChange={(items) =>
                edit((p) => {
                  p.reportItems = items;
                }, false)
              }
              onError={setError}
            />
          ) : view === "sql" ? (
            <QueryView
              project={p}
              client={client.current!}
              resultState={result}
              onChange={(queries) =>
                edit((p) => {
                  p.queries = queries;
                }, false)
              }
            />
          ) : chart ? (
            <ChartView
              chart={chart}
              columns={getColumns({ kind: "recipe", id: chart.inputRecipeId })}
              project={p}
              client={client.current!}
              revision={completeRecipe(p,result,chart.inputRecipeId) ? client.current!.generation : -1}
              onDuplicate={()=>{
                const copy=duplicateChart(chart,p.charts);
                edit(p=>p.charts.push(copy),false);
                open("chart",copy.id);
              }}
              onDelete={()=>{
                if (p.reportItems.some(i=>i.refId===chart.id || i.evidenceIds?.includes(chart.id))) {
                  setError("Remove the report link to this chart before deleting it.");
                  return;
                }
                edit(p=>{
                  p.charts=p.charts.filter(c=>c.id!==chart.id);
                  if(p.viewState.selectedChart===chart.id) delete p.viewState.selectedChart;
                },false);
                open("recipe",chart.inputRecipeId);
              }}
              onChange={(c) =>
                edit((p) => {
                  p.charts = p.charts.map((x) => (x.id === c.id ? c : x));
                  for(const item of p.reportItems)
                    if(item.evidenceIds?.includes(c.id)) item.reviewRevision=p.revision-1;
                }, false)
              }
              onContributors={(ids) => {
                showContributors(ids);
                setNotice(
                  `${ids.length} source contributions selected. Use the contributing-records drawer below.`,
                );
              }}
              onCategory={(columnId) => {
                const op = newOperation(
                  "categories",
                  getColumns({ kind: "recipe", id: chart.inputRecipeId }),
                );
                op.params.columnId = columnId;
                edit((p) => {
                  p.recipes
                    .find((r) => r.id === chart.inputRecipeId)!
                    .operations.push(op);
                });
                open("recipe", chart.inputRecipeId);
                setOperationId(op.id);
                setInspector("Configure");
              }}
              onExtract={extractChart}
              onCreateFilter={(chart, expression) => {
                const id = uid("recipe");
                edit((p) =>
                  p.recipes.push({
                    id,
                    name: chart.name + " · selected records",
                    inputRef: { kind: "recipe", id: chart.inputRecipeId },
                    rowMeaning:
                      p.recipes.find((r) => r.id === chart.inputRecipeId)
                        ?.rowMeaning || "",
                    operations: [
                      {
                        id: uid("op"),
                        kind: "filter",
                        version: 1,
                        params: { expression },
                        note: "Explicit category/range predicate created from a chart selection.",
                      },
                    ],
                  }),
                );
                open("recipe", id);
              }}
            />
          ) : recipe || source ? (
            <>
              <div className="recipe-upper">
                <section className="recipe-canvas">
                  <div className="editor-heading">
                    <div className="recipe-title">
                      <div className="eyebrow">
                        {source ? "IMMUTABLE SOURCE" : "TABLE RECIPE"}{" "}
                        <span>
                          {" "}
                          /{" "}
                          {String(
                            p.recipes.findIndex((r) => r.id === recipe?.id) + 1,
                          ).padStart(2, "0")}
                        </span>
                      </div>
                      <h2>{recipe?.name || source?.name}</h2>
                    </div>
                    <div className="inline">
                      {recipe && (
                        <>
                          <button
                            className="quiet"
                            onClick={() =>
                              addRecipe({ kind: "recipe", id: recipe.id })
                            }
                          >
                            <GitBranch size={15} />
                            Branch
                          </button>
                          <button
                            className="outline-accent"
                            onClick={visualize}
                          >
                            <BarChart3 size={15} />
                            Visualize table
                          </button>
                        </>
                      )}
                      {source && (
                        <button
                          className="primary"
                          onClick={() =>
                            addRecipe({ kind: "source", id: source.id })
                          }
                        >
                          <Plus size={15} />
                          Build a recipe
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="recipe-context">
                    <span>One row represents</span>
                    <input
                      aria-label="Row meaning"
                      placeholder="Describe the unit of observation…"
                      value={recipe?.rowMeaning || source?.rowMeaning || ""}
                      onChange={(e) =>
                        recipe
                          ? changeRecipe((r) => {
                              r.rowMeaning = e.target.value;
                            })
                          : edit((p) => {
                              p.sources.find(
                                (s) => s.id === source!.id,
                              )!.rowMeaning = e.target.value;
                            }, false)
                      }
                    />
                  </div>
                  {recipe ? (
                    <>
                      <div className="canvas-toolbar">
                        <div className="segmented">
                          {["Blocks", "Recipe list"].map((e) => (
                            <button
                              key={e}
                              className={editor === e ? "active" : ""}
                              onClick={() => setEditor(e)}
                            >
                              {e === "Blocks" ? (
                                <BlocksIcon size={14} />
                              ) : (
                                <List size={14} />
                              )}{" "}
                              {e}
                            </button>
                          ))}
                        </div>
                        <details className="recipe-tools" onClick={e=>{ if((e.target as HTMLElement).closest("button")) e.currentTarget.open=false; }}>
                        <summary>Recipe tools</summary>
                        <div className="menu-popover">
                          <button onClick={()=>{
                            const copy=duplicateRecipe(recipe,p.recipes);
                            edit(p=>p.recipes.push(copy));
                            open("recipe",copy.id);
                          }}>Duplicate recipe</button>
                          <button onClick={()=>{
                            if(!completeRecipe(p,result,recipe.id)){
                              setError("Run the complete recipe before transforming its output columns.");
                              return;
                            }
                            setBulk(true);
                          }}>Transform multiple columns…</button>
                        </div>
                      </details>
                      <span>{recipe.operations.length} operations</span>
                        <label className="auto-preview" title={large?"Large source. Preview runs only this recipe and its dependencies, with 40 visible rows. Use Run all outputs for every branch.":undefined}>
                          <input
                            type="checkbox"
                            checked={auto}
                            onChange={(e) => setAuto(e.target.checked)}
                          />
                          {large ? "Auto preview · 40 rows" : "Auto preview"}
                        </label>
                      </div>
                      {editor === "Blocks" ? (
                        <Blocks
                          recipe={recipe}
                          sourceName={
                            [...p.sources, ...p.recipes].find(
                              (s) => s.id === recipe.inputRef.id,
                            )?.name || "Missing input"
                          }
                          columns={usefulColumns(
                            recipe,
                            steps,
                            getColumns(recipe.inputRef),
                          )}
                          steps={steps}
                          selected={operationId}
                          onSelect={(id) => {
                            setOperationId(id);
                            setInspector("Configure");
                          }}
                          onChange={(ops) =>
                            changeRecipe((r) => {
                              r.operations = ops;
                            })
                          }
                        />
                      ) : (
                        <div className="recipe-list">
                          <button
                            className={
                              "from-block " + (!operationId ? "selected" : "")
                            }
                            onClick={() => setOperationId("@input")}
                          >
                            <Table2 size={17} />
                            <span>
                              FROM{" "}
                              <strong>
                                {
                                  [...p.sources, ...p.recipes].find(
                                    (s) => s.id === recipe.inputRef.id,
                                  )?.name
                                }
                              </strong>
                            </span>
                          </button>
                          {recipe.operations.map((o, i) => (
                            <div key={o.id}>
                              <button
                                className="insert-boundary"
                                aria-label={`Insert before step ${i + 1}`}
                                onClick={() => {
                                  setInsertAt(i);
                                  setPane("Project");
                                }}
                              >
                                <Plus size={12} />
                                Insert operation here
                              </button>
                              <div
                                className={
                                  "operation-card " +
                                  (operationId === o.id ? "selected" : "")
                                }
                                style={
                                  {
                                    "--category":
                                      registry[o.kind as OpKind]?.color,
                                  } as React.CSSProperties
                                }
                              >
                                <button
                                  className="operation-main"
                                  onClick={() => setOperationId(o.id)}
                                >
                                  <span className="operation-number">
                                    {String(i + 1).padStart(2, "0")}
                                  </span>
                                  <div>
                                    <strong>
                                      {registry[o.kind as OpKind]?.label}
                                    </strong>
                                    <p>
                                      {operationDetail(
                                        o,
                                        steps[i]?.before.columns || columns,
                                      )}
                                    </p>
                                    <small>
                                      {steps[i]?.error
                                        ? "Error: " + steps[i].error
                                        : steps[i]?.after
                                          ? `${steps[i].before.rowCount} → ${steps[i].after!.rowCount} rows · ${steps[i].after!.columns.length} columns`
                                          : "Not evaluated"}
                                    </small>
                                  </div>
                                </button>
                                <div className="operation-list-actions">
                                  <button
                                    aria-label={`Move step ${i + 1} up`}
                                    disabled={i === 0}
                                    onClick={() =>
                                      changeRecipe((r) => {
                                        [r.operations[i - 1], r.operations[i]] =
                                          [
                                            r.operations[i],
                                            r.operations[i - 1],
                                          ];
                                      })
                                    }
                                  >
                                    <ArrowUp size={14} />
                                  </button>
                                  <button
                                    aria-label={`Move step ${i + 1} down`}
                                    disabled={
                                      i === recipe.operations.length - 1
                                    }
                                    onClick={() =>
                                      changeRecipe((r) => {
                                        [r.operations[i + 1], r.operations[i]] =
                                          [
                                            r.operations[i],
                                            r.operations[i + 1],
                                          ];
                                      })
                                    }
                                  >
                                    <ArrowDown size={14} />
                                  </button>
                                  <button
                                    aria-label={`Delete step ${i + 1}`}
                                    onClick={() =>
                                      changeRecipe((r) =>
                                        r.operations.splice(i, 1),
                                      )
                                    }
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                          <button
                            className="insert-boundary"
                            onClick={() => {
                              setInsertAt(recipe.operations.length);
                              setPane("Project");
                            }}
                          >
                            <Plus size={12} />
                            Add the next operation
                          </button>
                        </div>
                      )}
                      <div className="canvas-footer">
                        <span>↳ Select a block to see what it changes.</span>
                        <button
                          className="quiet"
                          onClick={() => {
                            setInsertAt(recipe.operations.length);
                            setPane("Project");
                            setSearch("");
                          }}
                        >
                          <Plus size={14} />
                          Add operation
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="source-overview">
                      <div className="source-icon">
                        <Table2 size={40} />
                      </div>
                      <h3>The original, always within reach.</h3>
                      <p>
                        Source bytes and import settings are preserved in your
                        project. Preview values are read-only; every data edit
                        belongs in a recipe.
                      </p>
                      <div className="source-facts">
                        <span>
                          <strong>
                            {result?.tables[source!.id]?.rowCount ?? "—"}
                          </strong>{" "}
                          rows
                        </span>
                        <span>
                          <strong>{source!.columns.length}</strong> columns
                        </span>
                        <span>
                          <strong>
                            {source!.importSpec.format.toUpperCase()}
                          </strong>{" "}
                          source
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setReplaceSource(source);
                          fileInput.current?.click();
                        }}
                      >
                        Replace source with reviewed mapping…
                      </button>
                      <small>
                        SHA-256 · {source!.fingerprint.slice(0, 24)}…
                      </small>
                    </div>
                  )}
                </section>
                <aside className="inspector">
                  <div className="inspector-tabs">
                    {["Configure", "Explain", "Checks", "SQL"].map((t) => (
                      <button
                        key={t}
                        className={inspector === t ? "active" : ""}
                        onClick={() => setInspector(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="inspector-content">
                    {inspector === "Configure" ? (
                      op && recipe ? (
                        <>
                          <div className="operation-actions">
                            <button
                              title="Move up"
                              aria-label="Move operation up"
                              onClick={() => mutateOp("up")}
                            >
                              <ArrowUp size={15} />
                            </button>
                            <button
                              title="Move down"
                              aria-label="Move operation down"
                              onClick={() => mutateOp("down")}
                            >
                              <ArrowDown size={15} />
                            </button>
                            <button
                              title="Duplicate"
                              aria-label="Duplicate operation"
                              onClick={() => mutateOp("duplicate")}
                            >
                              <Copy size={15} />
                            </button>
                            <button
                              title="Delete"
                              aria-label="Delete operation"
                              onClick={() => mutateOp("delete")}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          {step?.after && <StepChanges step={step} op={op}/>}
                          <Configure
                            key={op.id}
                            operation={op}
                            previewRename={(params, columns) =>
                              client.current!.request("renamePreview", {
                                params,
                                columns,
                              })
                            }
                            previewColumnRegex={(params, columns) =>
                              client.current!.request("columnRegexPreview", {
                                params,
                                columns: columns.map(({ id, name }) => ({
                                  id,
                                  name,
                                })),
                              })
                            }
                            previewRegex={(params, sample) =>
                              client.current!.request("regexPreview", {
                                params,
                                sample,
                              })
                            }
                            columns={columns}
                            project={p}
                            referenceColumns={getColumns}
                            onChange={(updated) =>
                              changeRecipe((r) => {
                                r.operations = r.operations.map((o) =>
                                  o.id === updated.id ? updated : o,
                                );
                              })
                            }
                          />
                          <button
                            className="extract-button"
                            onClick={extractPrefix}
                          >
                            Extract prefix as recipe
                          </button>
                        </>
                      ) : recipe ? (
                        <>
                          <div className="eyebrow">RECIPE SETTINGS</div>
                          <h3>A named, reusable table.</h3>
                          <Text
                            label="Recipe name"
                            value={recipe.name}
                            onChange={(v) =>
                              changeRecipe((r) => {
                                r.name = v;
                              })
                            }
                          />
                          <RefSelect
                            label="Start from"
                            value={recipe.inputRef}
                            project={p}
                            onChange={(v) => {
                              try {
                                const clone = structuredClone(p);
                                clone.recipes.find(
                                  (r) => r.id === recipe.id,
                                )!.inputRef = v;
                                validateProject(clone);
                                changeRecipe((r) => {
                                  r.inputRef = v;
                                });
                              } catch (e) {
                                setError((e as Error).message);
                              }
                            }}
                          />
                          <p className="muted">
                            Select an operation to configure it. Use the toolbox
                            to add your next step.
                          </p>
                          <button
                            className="danger-text"
                            onClick={() => {
                              const used =
                                p.recipes.some((r) =>
                                  dependencies(r).some(
                                    (d) => d.id === recipe.id,
                                  ),
                                ) ||
                                p.charts.some(
                                  (c) => c.inputRecipeId === recipe.id,
                          ) || p.queries.some(q=>Object.values(q.tableBindings).includes(recipe.id)) ||
                            p.reportItems.some(i=>i.refId===recipe.id || i.evidenceIds?.includes(recipe.id));
                              if (used) {
                                setError(
                                  "This recipe is referenced by a recipe, chart, report or SQL query. Update those references before deleting it.",
                                );
                                return;
                              }
                              edit((p) => {
                                p.recipes = p.recipes.filter(
                                  (r) => r.id !== recipe.id,
                                );
                              });
                              setSelected({
                                kind: "source",
                                id: p.sources[0]?.id || "",
                              });
                            }}
                          >
                            Delete recipe
                          </button>
                        </>
                      ) : source ? (
                        <>
                          <h3>Source metadata</h3>
                          <Text
                            label="Attribution"
                            value={source.attribution}
                            onChange={(v) =>
                              edit((p) => {
                                p.sources.find(
                                  (s) => s.id === source.id,
                                )!.attribution = v;
                              }, false)
                            }
                          />
                          {source.columns.map((c) => (
                            <details key={c.id}>
                              <summary>
                                {c.name} <small>{c.type}</small>
                              </summary>
                              <Select
                                label="Analytical role"
                                value={c.role}
                                options={[
                                  "nominal",
                                  "ordinal",
                                  "quantitative",
                                  "temporal",
                                  "identifier",
                                ]}
                                onChange={(v) =>
                                  edit((p) => {
                                    p.sources
                                      .find((s) => s.id === source.id)!
                                      .columns.find(
                                        (x) => x.id === c.id,
                                      )!.role = v as Column["role"];
                                  })
                                }
                              />
                              <Text
                                label="Units"
                                value={c.units || ""}
                                onChange={(v) =>
                                  edit((p) => {
                                    p.sources
                                      .find((s) => s.id === source.id)!
                                      .columns.find(
                                        (x) => x.id === c.id,
                                      )!.units = v;
                                  }, false)
                                }
                              />
                              <Field label="Ordered category levels (one per line)">
                                <textarea
                                  value={c.levels?.join("\n") || ""}
                                  onChange={(e) =>
                                    edit((p) => {
                                      p.sources
                                        .find((s) => s.id === source.id)!
                                        .columns.find(
                                          (x) => x.id === c.id,
                                        )!.levels = e.target.value
                                        ? e.target.value.split("\n")
                                        : undefined;
                                    })
                                  }
                                />
                              </Field>
                              <Text
                                label="Description"
                                value={c.description || ""}
                                onChange={(v) =>
                                  edit((p) => {
                                    p.sources
                                      .find((s) => s.id === source.id)!
                                      .columns.find(
                                        (x) => x.id === c.id,
                                      )!.description = v;
                                  }, false)
                                }
                              />
                            </details>
                          ))}
                        </>
                      ) : null
                    ) : inspector === "Explain" ? (
                      <>
                        <div className="eyebrow">DETERMINISTIC EXPLANATION</div>
                        <h3>
                          {op
                            ? registry[op.kind as OpKind].label
                            : "How this table works"}
                        </h3>
                        <p>
                          {op
                            ? registry[op.kind as OpKind].description
                            : "Immutable sources feed named recipes. Every operation has inspectable input and output."}
                        </p>
                        {step?.after && (
                          <div className="explain-counts">
                            <strong>
                              {step.before.rowCount.toLocaleString()}
                            </strong>
                            <span>input rows</span>
                            <span>↓</span>
                            <strong>
                              {step.after.rowCount.toLocaleString()}
                            </strong>
                            <span>output rows</span>
                          </div>
                        )}
                        {op?.note && <blockquote>{op.note}</blockquote>}
                        {step?.after?.reviewMeaning && (
                          <p className="warning-box">
                            This operation changes table structure. Review the
                            authored unit of observation.
                          </p>
                        )}
                        <p className="muted">
                          Missing is distinct from blank text and zero. Without
                          Sort, preview order is a convenience, not an
                          analytical guarantee.
                        </p>
                      </>
                    ) : inspector === "Checks" ? (
                      <>
                        <h3>Quality & diagnostics</h3>
                        {result ? (
                          <p
                            className={
                              result.diagnostics.some(
                                (d) => d.severity === "required",
                              )
                                ? "warning-box"
                                : "success-box"
                            }
                          >
                            {result.diagnostics.some(
                              (d) => d.severity === "required",
                            )
                              ? "Required checks failed — results remain inspectable."
                              : result.status === "failed"
                                ? "Some outputs failed; checks may be incomplete."
                                : "All evaluated required checks passed."}
                          </p>
                        ) : (
                          <p className="muted">
                            Run to evaluate checks. No counts have been computed
                            yet.
                          </p>
                        )}
                        {[
                          ...(step?.after?.diagnostics || []),
                          ...(result?.diagnostics.filter(
                            (d) => d.operationId !== op?.id,
                          ) || []),
                        ].map((d, i) => (
                          <div className={"diagnostic " + d.severity} key={i}>
                            <strong>
                              {d.severity === "info" ? "ⓘ" : "⚠"} {d.message}
                            </strong>
                            {d.examples?.length ? (
                              <pre>
                                {JSON.stringify(
                                  d.examples,
                                  (_, v) =>
                                    typeof v === "bigint" ? String(v) : v,
                                  2,
                                )}
                              </pre>
                            ) : null}
                          </div>
                        ))}
                        {result?.errors.map((e, i) => (
                          <p key={i} className="error-box">
                            {e.message}
                          </p>
                        ))}
                      </>
                    ) : (
                      <>
                        <h3>Generated DuckDB SQL</h3>
                        <p className="muted">
                          Read-only projection of the canonical recipe. Select a
                          block to see its mapped query.
                        </p>
                        {steps.map((s) => (
                          <button
                            className={
                              "sql-step " +
                              (s.operationId === operationId ? "active" : "")
                            }
                            key={s.operationId}
                            onClick={() => setOperationId(s.operationId)}
                          >
                            {
                              registry[
                                recipe?.operations.find(
                                  (o) => o.id === s.operationId,
                                )?.kind as OpKind
                              ]?.label
                            }
                          </button>
                        ))}
                        <pre className="sql-code">
                          {step?.after?.sql ||
                            result?.tables[selected.id]?.sql ||
                            "Run the recipe to resolve its schema and generate SQL."}
                        </pre>
                        <button onClick={exportSQL}>
                          Export runnable SQL + sources
                        </button>
                      </>
                    )}
                  </div>
                </aside>
              </div>
            </>
          ) : (
            <div className="empty-state welcome">
              <div className="brand-mark">▦</div>
              <div className="eyebrow">A PLACE TO THINK WITH DATA</div>
              <h1>
                Start with a table.
                <br />
                Follow your curiosity.
              </h1>
              <p>
                Build a recipe, inspect every change, and turn a dataset into a
                story you can explain.
              </p>
              <div className="inline">
                <button
                  className="primary"
                  onClick={() => fileInput.current?.click()}
                >
                  <Upload size={17} />
                  Import a dataset
                </button>
                <button onClick={() => setShowExamples(true)}>
                  Explore examples
                </button>
              </div>
              <small>CSV · TSV · Excel / local and private by default</small>
            </div>
          )}
          {view === "workspace" && (recipe || source || chart) && (
            <section
              className="bottom-inspector"
              style={{ height: maximized ? "100%" : tableHeight }}
            >
              <div
                className="resize-handle"
                role="separator"
                aria-label="Resize table inspector"
                aria-orientation="horizontal"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp")
                    setTableHeight((h) => Math.min(600, h + 30));
                  if (e.key === "ArrowDown")
                    setTableHeight((h) => Math.max(160, h - 30));
                }}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const start = e.clientY,
                    initial = tableHeight;
                  const move = (event: PointerEvent) =>
                    setTableHeight(
                      Math.max(
                        160,
                        Math.min(
                          window.innerHeight - 190,
                          initial + start - event.clientY,
                        ),
                      ),
                    );
                  const end = () => {
                    window.removeEventListener("pointermove", move);
                    window.removeEventListener("pointerup", end);
                  };
                  window.addEventListener("pointermove", move);
                  window.addEventListener("pointerup", end);
                }}
              />
              <div className="bottom-toolbar">
                <div className="bottom-tabs">
                  {[
                    "Before",
                    "After",
                    "Column profiles",
                    "Changes",
                    "Contributing records",
                  ].map((t) => (
                    <button
                      key={t}
                      className={bottom === t ? "active" : ""}
                      onClick={() => setBottom(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="inline">
                  <span className={"result-state " + status}>
                    {status === "ready" ? "● Current" : stateLabel}
                  </span>
                  <button
                    className="icon-button"
                    aria-label={
                      maximized
                        ? "Restore inspector size"
                        : "Maximize inspector"
                    }
                    onClick={() => setMaximized(!maximized)}
                  >
                    {maximized ? (
                      <Minimize2 size={15} />
                    ) : (
                      <Maximize2 size={15} />
                    )}
                  </button>
                </div>
              </div>
              <div className="bottom-content">
                {bottom === "Before" || bottom === "After" ? (
                  <DataTable
                    table={
                      bottom === "Before"
                        ? before || undefined
                        : chart
                          ? result?.tables[chart.inputRecipeId]
                          : table
                    }
                    selected={rowSelected}
                    onSelect={(i) => {
                      setRowSelected(i);
                      const t =
                        bottom === "Before"
                          ? before
                          : chart
                            ? result?.tables[chart.inputRecipeId]
                            : table;
                      if (t) showContributors(t.lineage[i]);
                    }}
                  />
                ) : bottom === "Column profiles" ? (
                  <Profiles
                    key={`${result?.revision}:${table?.id}`}
                    loadDistribution={(tableId, columnId) =>
                      client.current!.request("distribution", {
                        tableId,
                        columnId,
                      })
                    }
                    table={chart ? result?.tables[chart.inputRecipeId] : table}
                  />
                ) : bottom === "Changes" ? (
                  step?.after ? (
                    <div className="changes">
                      <div>
                        <strong>
                          {step.after.rowCount - step.before.rowCount > 0
                            ? "+"
                            : ""}
                          {step.after.rowCount - step.before.rowCount}
                        </strong>
                        <span>row change</span>
                      </div>
                      <div>
                        <strong>
                          {step.after.columns.length -
                            step.before.columns.length >
                          0
                            ? "+"
                            : ""}
                          {step.after.columns.length -
                            step.before.columns.length}
                        </strong>
                        <span>column change</span>
                      </div>
                      <div>
                        <strong>
                          {step.after.profiles.reduce(
                            (s, p) => s + p.missing,
                            0,
                          ) -
                            step.before.profiles.reduce(
                              (s, p) => s + p.missing,
                              0,
                            )}
                        </strong>
                        <span>net missing-cell change</span>
                      </div>
                      <section>
                        <p>
                          {step.after.diagnostics
                            .map((d) => d.message)
                            .join(" ") ||
                            "Row-preserving operation; inspect Before and After for value changes."}
                        </p>
                        {step.after.reviewMeaning && (
                          <p className="warning-box">
                            Row meaning needs review after this structural
                            change.
                          </p>
                        )}
                        <p>
                          Added:{" "}
                          {step.after.columns
                            .filter(
                              (c) =>
                                !step.before.columns.some((x) => x.id === c.id),
                            )
                            .map((c) => c.name)
                            .join(", ") || "none"}{" "}
                          · Removed:{" "}
                          {step.before.columns
                            .filter(
                              (c) =>
                                !step.after!.columns.some((x) => x.id === c.id),
                            )
                            .map((c) => c.name)
                            .join(", ") || "none"}
                        </p>
                      </section>
                    </div>
                  ) : (
                    <div className="empty-state small">
                      <p>
                        Select an evaluated operation to inspect its changes.
                      </p>
                    </div>
                  )
                ) : (
                  <div className="contributors">
                    {lineage.length ? (
                      <>
                        <p>
                          <strong>{lineage.length}</strong> distinct source
                          records contribute. This is value lineage; the recipe
                          records transformation provenance.
                        </p>
                        {contributorRows.map((group: any) => (
                          <div key={group.source.id}>
                            <h4>
                              {group.source.name} · showing {group.rows.length}{" "}
                              of {group.count}
                            </h4>
                            <div className="table-scroll">
                              <table>
                                <thead>
                                  <tr>
                                    <th>Source row</th>
                                    {group.source.columns.map((c: Column) => (
                                      <th key={c.id}>{c.name}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {group.rows.map((row: any) => (
                                    <tr key={row.index}>
                                      <td>{row.index}</td>
                                      {row.values?.map((v: any, i: number) => (
                                        <td key={i}>{v === null ? "∅" : v}</td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="muted">
                        Select a table row or click a chart mark to inspect its
                        source records.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
      <footer className="statusbar" aria-busy={opening}>
        <span>
          <span className={"status-dot " + status} />
          {opening ? "Opening project…" : progress}
        </span>
        <span>
          DuckDB {result?.engineVersion || "Wasm"}{" "}
          <span className="sub-divider">/</span>All statistics use the full
          input <span className="sub-divider">/</span>Local workspace
        </span>
      </footer>
      <input
        hidden
        ref={fileInput}
        type="file"
        accept=".csv,.tsv,.xlsx"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setImportFile(file);
          e.target.value = "";
        }}
      />
      <input
        hidden
        ref={openInput}
        disabled={opening}
        type="file"
        accept=".datacanvas"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setOpening(true);
          try {
            const archive = new Uint8Array(await file.arrayBuffer());
            await loadBundle(unpackBundle(archive));
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setOpening(false);
          }
        }}
      />
      {importFile && (
        <ImportDialog
          file={importFile}
          replacement={replaceSource}
          onClose={() => {
            setImportFile(undefined);
            setReplaceSource(undefined);
          }}
          onImport={(source, bytes) => {
            const project = structuredClone(p);
            if (replaceSource)
              project.sources = project.sources.map((s) =>
                s.id === source.id ? source : s,
              );
            else project.sources.push(source);
            commit({
              project,
              assets: { ...bundle.assets, [source.assetRef]: bytes },
            });
            setImportFile(undefined);
            setReplaceSource(undefined);
            open("source", source.id);
          }}
        />
      )}
      {bulk && recipe && <BulkTransform columns={getColumns({kind:"recipe",id:recipe.id})}
        onClose={()=>setBulk(false)} onApply={ops=>{
          if(recipe.operations.length+ops.length>500) throw new Error("This would exceed 500 steps. Start a branch first.");
          changeRecipe(r=>r.operations.push(...ops));
          setOperationId(ops[0].id);
          setInspector("Configure");
          setBulk(false);
        }}/>}
      {submissionDialog && (
        <SubmissionChecklist
          project={p}
          result={result}
          client={client.current!}
          saving={submissionDialog === "save"}
          onChange={(settings) =>
            edit((p) => {
              p.submission = settings;
            }, false)
          }
          onClose={() => setSubmissionDialog(undefined)}
          onSave={downloadPortable}
          onValidate={()=>run("validate")}
          validation={validation}
          progress={progress}
          running={status==="running"}
        />
      )}
      {showExamples && (
        <div className="modal-backdrop">
          <section
            className="modal examples-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="examples-title"
          >
            <header>
              <div>
                <div className="eyebrow">SMALL DATA. USEFUL QUESTIONS.</div>
                <h2 id="examples-title">Find your next starting point.</h2>
                <p>
                  Ordinary, fully editable projects. Your current draft stays in
                  recovery.
                </p>
              </div>
              <button
                className="icon-button"
                aria-label="Close examples"
                onClick={() => setShowExamples(false)}
              >
                <X size={20} />
              </button>
            </header>
            <div className="example-grid">
              {exampleInfo.map((info, i) => (
                <button
                  className="example-card"
                  key={info.id}
                  onClick={async () => loadBundle(await example(info.id))}
                >
                  <div
                    className={
                      "example-art " +
                      (["bikes", "trees"].includes(info.id)
                        ? "art-map"
                        : "art-" + (i - 2))
                    }
                  >
                    {["bikes", "trees"].includes(info.id) ? (
                      <svg viewBox="0 0 240 100" aria-hidden="true">
                        <path
                          d="M0 72L60 46L104 66L168 34L240 48M46 0L64 100M162 0L145 100"
                          fill="none"
                          stroke="#fff"
                          strokeWidth="8"
                        />
                        {info.id === "bikes" ? (
                          <g fill="#277c6c" stroke="#fff" strokeWidth="3">
                            <circle cx="58" cy="47" r="10" />
                            <circle cx="108" cy="64" r="7" />
                            <circle cx="163" cy="37" r="13" />
                            <circle cx="205" cy="45" r="8" />
                          </g>
                        ) : (
                          <g stroke="#fff" strokeWidth="3">
                            <path d="M20 15H86V49H20Z" fill="#46327e" />
                            <path d="M86 15H152V49H86Z" fill="#21918c" />
                            <path d="M152 15H218V49H152Z" fill="#a0da39" />
                            <path d="M20 49H86V85H20Z" fill="#3b528b" />
                            <path d="M86 49H152V85H86Z" fill="#28ae80" />
                            <path d="M152 49H218V85H152Z" fill="#becbc5" />
                          </g>
                        )}
                      </svg>
                    ) : i === 2 ? (
                      <>
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </>
                    ) : i === 3 ? (
                      <>
                        <span>001</span>
                        <span>001</span>
                        <span>002</span>
                      </>
                    ) : (
                      <>
                        <i />
                        <i />
                        <i />
                      </>
                    )}
                  </div>
                  <span className="eyebrow">{info.tag}</span>
                  <h3>{info.title}</h3>
                  <p>{info.description}</p>
                  <span className="example-open">
                    Open project <ChevronRight size={16} />
                  </span>
                </button>
              ))}
            </div>
            <footer>
              <span>
                Synthetic datasets · CC0 · the street-map example loads online
                tiles
              </span>
            </footer>
          </section>
        </div>
      )}
      {showRecovery && (
        <div className="modal-backdrop">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Recover a project"
          >
            <header>
              <h2>Your local drafts</h2>
              <button
                onClick={() => setShowRecovery(undefined)}
                aria-label="Close recovery"
              >
                <X size={18} />
              </button>
            </header>
            <div className="recovery-list">
              {showRecovery
                .sort((a, b) => b.savedAt - a.savedAt)
                .map((r) => (
                  <button
                    key={r.key}
                    onClick={()=>r.load().then(loadBundle).catch(e=>setError(e.message))}
                  >
                    <strong>{r.title} · revision {r.revision}</strong>
                    <span>{new Date(r.savedAt).toLocaleString()}</span>
                  </button>
                ))}
            </div>
          </section>
        </div>
      )}
      {showHelp && (
        <div className="modal-backdrop">
          <section
            className="modal help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Data Canvas guide"
          >
            <header>
              <div>
                <div className="eyebrow">QUICK START</div>
                <h2>Make each step explainable.</h2>
              </div>
              <button
                aria-label="Close help"
                onClick={() => setShowHelp(false)}
              >
                <X size={18} />
              </button>
            </header>
            <div className="help-content">
              <ol>
                <li>
                  <strong>Import a table.</strong> Review delimiters, missing
                  tokens, types, and the unit of observation.
                </li>
                <li>
                  <strong>Build a recipe.</strong> Click operations in the
                  toolbox or snap blocks into the vertical stack. Configure
                  expressions and nested conditions in the inspector.
                </li>
                <li>
                  <strong>Inspect each change.</strong> Run or Step. Select a
                  block for Before/After, profiles, diagnostics, and its
                  generated SQL.
                </li>
                <li>
                  <strong>Follow the evidence.</strong> Branch a recipe,
                  visualize its full output, and click a mark to inspect
                  contributing records.
                </li>
                <li>
                  <strong>Save and share.</strong> Download a portable
                  .datacanvas file. Browser recovery is automatic and separate
                  from a backup.
                </li>
              </ol>
              <h3>Semantics you can rely on</h3>
              <p>
                Filters keep true only. Missing comparisons are unknown. Null
                join keys never match. Numeric summaries ignore missing;
                all-missing sums are missing. Counts distinguish rows, valid
                values, and distinct nonmissing values. Without Sort, there is
                no analytical ordering. Parsing uses explicit date formats;
                timestamp policy is UTC. Sampling is deterministic with a saved
                seed.
              </p>
              <h3>Keyboard access</h3>
              <p>
                Use Recipe list for the same add, move, configure, and delete
                commands without dragging. Tab moves between controls. Ctrl/⌘ S
                saves a portable project; Ctrl/⌘ Z undoes; Ctrl/⌘ Enter runs.
              </p>
              <h3>Practical limits</h3>
              <p>
                Table previews show 100 rows; statistics use all rows. Raw plots
                are capped at 20,000 marks; aggregate plots at 10,000 groups.
                Large results require explicit aggregation or sampling. The
                project archive limits are 64 MiB compressed / 256 MiB
                decompressed.
              </p>
              <p>
                <a
                  href="https://github.com/davbachman/DataCanvas"
                  target="_blank"
                  rel="noreferrer"
                >
                  Source, developer guide, measured tests, and known limitations
                  ↗
                </a>
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
function usefulColumns(recipe: Recipe, steps: any[], input: Column[]) {
  const map = new Map(input.map((c) => [c.id, c]));
  for (const step of steps)
    for (const c of step.before.columns) map.set(c.id, c);
  return [...map.values()];
}
