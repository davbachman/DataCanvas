import { type Chart, type Layer, type Expr, col, binary, lit } from "../domain/model";

/** Shared by statistical SQL, recipe extraction and click-to-filter. */
export function chartFields(chart: Chart, layer: Layer) {
  const heat = layer.mark === "heatmap";
  const y = ["count","histogram","rule"].includes(layer.mark) ? undefined : layer.y;
  const grouped = ["bar","count","box","errorbar","errorband","heatmap"].includes(layer.mark);
  const groups = [...new Set([
    chart.facetRow, chart.facetColumn,
    heat ? undefined : layer.color, layer.detail, layer.size, layer.shape,
    ["line","errorband"].includes(layer.mark) ? layer.strokeDashField : undefined,
    grouped ? layer.x : undefined, heat ? y : undefined,
  ].filter((id): id is string => !!id))];
  const measure = heat ? layer.color : y;
  const required = [layer.x, ...(!["line","errorbar","errorband"].includes(layer.mark) ? [y] : [])];
  const predicates: Expr[] = [...new Set(required)].filter((id): id is string => !!id)
    .map(id => ({ kind:"unary", op:"not_missing", arg:col(id) }));
  if (chart.scales.xLog && layer.x) predicates.push(binary(">",col(layer.x),lit(0)));
  if (chart.scales.yLog && y) predicates.push(binary(">",col(y),lit(0)));
  return {groups, predicates, y, measure};
}
