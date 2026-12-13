import { normalizeColor } from "./colors";
import { chartStyleSchema } from "./chartStyle";
import { dependencies, type Project } from "./model";
import type { RunResult } from "../engine/core";
import { validateOperation } from "./operations";
export interface SubmissionSettings {
  enabled: boolean;
  required: { kind: "recipe" | "chart"; name: string }[];
}
export interface SubmissionReport {
  enabled: boolean;
  ready: boolean;
  issues: { code: string; message: string; id?: string }[];
  checkedOutputs: number;
}
export function completeRecipe(project: Project, result: RunResult | undefined, id: string, path = new Set<string>()): boolean {
  const recipe = project.recipes.find(r => r.id === id);
  if (!recipe || !result || result.revision !== project.revision || !result.tables[id] || path.has(id)) return false;
  const steps = result.steps[id] ?? [];
  if (recipe.operations.length !== steps.length || !recipe.operations.every((op,i) =>
    steps[i].operationId === op.id && steps[i].after && !steps[i].error)) return false;
  path.add(id);
  const valid = dependencies(recipe).every(ref => ref.kind === "source"
    ? !!result.tables[ref.id] : completeRecipe(project,result,ref.id,path));
  path.delete(id);
  return valid;
}

export function sameChart(chart: Project["charts"][number], computed: any) {
  if (computed.id !== chart.id) return false;
  try {
    const normalize = (c: typeof chart) => JSON.stringify({
      ...c,
      style: c.style ? chartStyleSchema.parse(c.style) : undefined,
      layers: c.layers.map(l => ({...l, constantColor:l.constantColor ? normalizeColor(l.constantColor) : undefined})),
    }, (_key,value) => value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]])) : value);
    return normalize(chart) === normalize(computed.authored);
  } catch { return false; }
}

/** Structural and computation checks only. No grading, answers, or expected data values. */
export function checkSubmission(
  project: Project,
  result?: RunResult,
): SubmissionReport {
  const config = project.submission,
    issues: SubmissionReport["issues"] = [];
  if (!config?.enabled)
    return { enabled: false, ready: true, issues, checkedOutputs: 0 };
  const add = (code: string, message: string, id?: string) =>
    issues.push({ code, message, id });
  const fresh = result?.revision === project.revision ? result : undefined;
  const seen = new Set<string>();
  for (const requirement of config.required) {
    const { kind, name } = requirement,
      key = kind + ":" + name;
    if (!name.trim()) {
      add("EMPTY_NAME", "Enter a name for every required output.");
      continue;
    }
    if (seen.has(key))
      add(
        "DUPLICATE_REQUIREMENT",
        `The checklist repeats required ${kind} “${name}”.`,
      );
    seen.add(key);
    const outputs = (
      kind === "recipe" ? project.recipes : project.charts
    ).filter((o) => o.name === name);
    if (!outputs.length)
      add("MISSING_OUTPUT", `Missing required ${kind} “${name}”.`);
    if (outputs.length > 1)
      add(
        "DUPLICATE_NAME",
        `Multiple ${kind} outputs are named “${name}”; give each required output a unique name.`,
      );
    for (const output of outputs) {
      const complete = "inputRecipeId" in output
        ? completeRecipe(project, fresh, output.inputRecipeId) &&
          fresh?.charts?.some(c => sameChart(output,c))
        : completeRecipe(project, fresh, output.id);
      // Chart comparison uses normalized saved values too; callers resolve the current chart before checking.
      if (!complete)
        add(
          "NOT_COMPUTED",
          `Required ${kind} “${name}” has no complete current computation. Run all outputs and check again.`,
          output.id,
        );
    }
  }
  for (const r of project.recipes)
    for (const op of r.operations)
      try {
        validateOperation(op);
      } catch (e) {
        add("INCOMPLETE_STEP", `${r.name}: ${(e as Error).message}`, op.id);
      }
  for (const d of fresh?.diagnostics || [])
    if (d.severity === "required") add("FAILED_CHECK",d.message,d.operationId);
  for (const error of fresh?.errors || [])
    add(
      "FAILED_COMPUTATION",
      error.message,
      error.operationId || error.recipeId,
    );
  return {
    enabled: true,
    ready: issues.length === 0,
    issues,
    checkedOutputs: config.required.length,
  };
}
