import { tableCSV } from "../export/csv";
import { ColorInput } from "../editor/ColorInput";
import { StyleControls } from "./StyleControls";
import { ChartBlocks } from "./ChartBlocks";
import { isPieMark, canOrient } from "../domain/charts";
import { mapNavigation } from "./mapNavigation";
import { exportSVG, renderedImages } from "./imageExport";
import type { MapSettings } from "../domain/geography";
import { defaultMap, isMapMark } from "../domain/geography";
import { MapControls } from "./MapControls";
import { useEffect, useRef, useState } from "react";
import embed from "vega-embed";
import { Download, Plus } from "lucide-react";
import type { Chart, Column, Project, Layer } from "../domain/model";
import { uid, type Expr } from "../domain/model";
import {
  markPredicate,
  brushPredicate,
  brushedContributors,
} from "./selection";
import type { ResolvedChart } from "./resolve";
import { WorkerClient } from "../engine/client";
import { Field, Text, Select, ColumnSelect, Multi } from "../editor/Configure";
import { DataTable } from "../editor/DataTable";
import { download } from "../persistence/bundle";
export function Plot({
  resolved,
  onMark,
  onView,
  onBrush,
  onMapView,
}: {
  resolved: ResolvedChart;
  onMapView?: (m: MapSettings) => void;
  onMark?: (layer: number, index: number) => void;
  onView?: (view: any) => void;
  onBrush?: (ranges: Record<string, any>) => void;
}) {
  const container = useRef<HTMLDivElement>(null),
    [error, setError] = useState("");
  const [tileError, setTileError] = useState(false);
  const suppressUntil = useRef(0);
  const mapViewCallback = useRef(onMapView);
  mapViewCallback.current = onMapView;
  const street = resolved.authored.map?.tiles === "openstreetmap";
  useEffect(() => {
    if (!onMapView || !resolved.authored.layers.some((l) => isMapMark(l.mark)))
      return;
    return mapNavigation(
      container.current!,
      resolved.authored.map || defaultMap(),
      (m) => mapViewCallback.current?.(m),
      () => {
        suppressUntil.current = Date.now() + 400;
      },
    );
  }, [resolved, !!onMapView]);
  useEffect(() => {
    let disposed = false;
    let view: any;
    let tileTimer: ReturnType<typeof setTimeout> | undefined;
    setTileError(false);
    embed(container.current!, resolved.spec as any, {
      actions: false,
      renderer: "svg",
    })
      .then((result) => {
        view = result.view;
        if (disposed) {
          view.finalize();
          return;
        }
        onView?.(view);
        view.addEventListener("click", (_: unknown, item: any) => {
          if (
            Date.now() >= suppressUntil.current &&
            item?.datum?._record !== undefined
          )
            onMark?.(item.datum._layer, item.datum._record);
        });
        if (
          resolved.authored.style?.arrangement !== "subplots" &&
          resolved.authored.layers.length === 1 &&
          ["scatter", "line"].includes(resolved.authored.layers[0].mark) &&
          !resolved.authored.facetRow &&
          !resolved.authored.facetColumn
        )
          view.addSignalListener("brush", (_: string, value: any) =>
            onBrush?.(value),
          );
        if (street) {
          const checkTiles = () => {
            if (disposed) return;
            const images = [...renderedImages(view).values()];
            if (images.length && images.every((i) => i.complete))
              setTileError(images.some((i) => !i.naturalWidth));
            else tileTimer = setTimeout(checkTiles, 500);
          };
          tileTimer = setTimeout(checkTiles, 500);
        }
        setError("");
      })
      .catch((e) => setError(e.message));
    return () => {
      disposed = true;
      clearTimeout(tileTimer);
      view?.finalize();
    };
  }, [resolved]);
  return (
    <>
      {error && <p className="error-box">{error}</p>}
      {tileError && (
        <p role="status" className="warning-box">
          Street tiles are unavailable. Your data is still shown; switch to
          built-in boundaries or retry when online.
        </p>
      )}
      <div
        className="plot"
        ref={container}
        tabIndex={onMapView ? 0 : undefined}
        aria-label={
          onMapView
            ? "Map: drag to pan, scroll to zoom, or use arrow and plus/minus keys"
            : undefined
        }
      />
      {street && (
        <p className="map-attribution">
          ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
          >
            OpenStreetMap contributors
          </a>
        </p>
      )}
    </>
  );
}
export function ChartView({
  chart,
  onChange,
  columns,
  project,
  client,
  revision,
  onContributors,
  onDuplicate, onDelete,
  onExtract,
  onCategory,
  onCreateFilter,
}: {
  chart: Chart;
  onChange: (c: Chart) => void;
  columns: Column[];
  project: Project;
  client: WorkerClient;
  revision: number;
  onContributors: (ids: string[]) => void;
  onCategory: (columnId: string) => void;
  onDuplicate:()=>void;
  onDelete:()=>void;
  onExtract: (c: Chart) => void;
  onCreateFilter: (c: Chart, expression: Expr) => void;
}) {
  const [resolved, setResolved] = useState<ResolvedChart>(),
    [error, setError] = useState(""),
    [tab, setTab] = useState("Plot"),
    [busy, setBusy] = useState(true);
  const view = useRef<any>(null);
  const [selection, setSelection] = useState<Expr | null>(null);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setResolved(undefined);
    setSelection(null);
    if (revision < 0) {
      setBusy(false);
      setError("Run the complete input recipe to view this chart.");
      return;
    }
    client
      .request("chart", { chart })
      .then((r) => {
        if (active) {
          setResolved(r);
          setError("");
        }
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setBusy(false));
    return () => {
      active = false;
    };
  }, [chart, revision]);
  const setLayer = (index: number, key: string, value: any) =>
    onChange({
      ...chart,
      layers: chart.layers.map((l, i) =>
        i === index ? { ...l, [key]: value } : l,
      ),
    });
  const circular = chart.layers.some((l) => isPieMark(l.mark));
  const mapping = chart.layers.some((l) => isMapMark(l.mark));
  const changeMark = (index: number, mark: Layer["mark"]) => {
    const previous = chart.layers[index];
    const longitude = columns.find((c) =>
      /^(lon|lng|long|longitude)$/i.test(c.name),
    )?.id;
    const latitude = columns.find((c) => /^(lat|latitude)$/i.test(c.name))?.id;
    const next: Layer = {
      ...previous,
      mark,
      x2:undefined,
      aggregate: ["bar","heatmap","choropleth"].includes(mark) ? previous.aggregate : undefined,
      // Keep previous field choices when switching families. chartFields ignores hidden Y.
      ...(isPieMark(mark)
        ? {
            aggregate:
              previous.mark === "count"
                ? "count"
                : ["count", "sum"].includes(previous.aggregate || "")
                  ? previous.aggregate
                  : undefined,
          }
        : {}),
      ...(mark === "map_points"
        ? { x: longitude || previous.x, y: latitude || previous.y }
        : {}),
    };
    onChange({
      ...chart,
      layers: chart.layers.map((l, i) => (i === index ? next : l)),
      ...(isPieMark(mark)
        ? { facetRow: undefined, facetColumn: undefined }
        : {}),
      ...(isMapMark(mark)
        ? {
            map: chart.map || defaultMap(),
            facetRow: undefined,
            facetColumn: undefined,
          }
        : {}),
    });
  };
  const scale = (key: string, value: any) =>
    onChange({ ...chart, scales: { ...chart.scales, [key]: value } });
  return (
    <div className="chart-layout">
      <section className="chart-main">
        <div className="editor-heading">
          <div>
            <div className="eyebrow">Chart studio · full-data statistics</div>
            <h2>{chart.name}</h2>
          </div>
          <div className="segmented">
            {[
              "Plot",
              "Chart blocks",
              "Statistical tables",
              "Specification",
            ].map((t) => (
              <button
                className={tab === t ? "active" : ""}
                key={t}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {tab === "Chart blocks" && (
          <ChartBlocks
            key={chart.id}
            chart={chart}
            columns={columns}
            recipes={project.recipes}
            onChange={onChange}
          />
        )}
        {busy && (
          <p className="progress-text">
            Resolving chart from the complete table…
          </p>
        )}
        {error && <p className="error-box">{error}</p>}
        {resolved && tab !== "Chart blocks" && (
          <>
            {tab === "Plot" ? (
              <>
                <div className="plot-card">
                  <Plot
                    resolved={resolved}
                    onMapView={
                      mapping
                        ? (m) => onChange({ ...chart, map: m })
                        : undefined
                    }
                    onView={(v) => (view.current = v)}
                    onBrush={(ranges) => {
                      const predicate = brushPredicate(ranges, columns);
                      setSelection(predicate);
                      if (predicate && resolved.tables[0])
                        onContributors(
                          brushedContributors(ranges, resolved.tables[0]),
                        );
                    }}
                    onMark={(layer, index) => {
                      const table = resolved.tables.find(
                        (t) => t.id === chart.layers[layer].id,
                      );
                      if (table) {
                        onContributors(table.lineage[index]);
                        setSelection(
                          markPredicate(chart, layer, table.rows[index]),
                        );
                      }
                    }}
                  />
                </div>
                <div className="chart-caption">
                  <span>
                    {mapping
                      ? "Click a point or filled region to inspect contributors. Drag to pan; scroll to zoom. Arrow and plus/minus keys also work when the map is focused."
                      : circular
                        ? "Click a slice to inspect contributors or create a category filter."
                        : "Click a mark to inspect contributors. Drag in a scatter/line plot to brush."}
                  </span>
                  <div className="inline">
                    <button
                      disabled={!selection}
                      onClick={() =>
                        selection && onCreateFilter(chart, selection)
                      }
                    >
                      Create filter from selection
                    </button>
                    {["svg", "png"].map((format) => (
                      <button
                        key={format}
                        onClick={async () => {
                          try {
                            const svg = await exportSVG(view.current);
                            if (format === "svg") {
                              download(
                                chart.name + ".svg",
                                svg,
                                "image/svg+xml",
                              );
                              return;
                            }
                            const url = await view.current?.toImageURL(format);
                            if (url) {
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = chart.name + "." + format;
                              a.click();
                            }
                          } catch (e) {
                            setError((e as Error).message);
                          }
                        }}
                      >
                        <Download size={14} />
                        {format.toUpperCase()}
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        download(
                          chart.name + ".json",
                          JSON.stringify(chart, null, 2),
                          "application/json",
                        )
                      }
                    >
                      Editable spec
                    </button>
                  </div>
                </div>
              </>
            ) : tab === "Statistical tables" ? (
              resolved.tables.map((t) => (
                <div key={t.id}>
                  <h3>
                    {chart.layers.find((l) => l.id === t.id)?.mark}{" "}
                    transformation
                </h3>
                <button onClick={()=>download(chart.name+" - "+t.id+".csv",tableCSV(t),"text/csv")}>
                  <Download size={14}/>Export statistics CSV
                </button>
                  <DataTable
                    table={t}
                    onSelect={(i) => onContributors(t.lineage[i])}
                  />
                </div>
              ))
            ) : (
              <pre>{JSON.stringify(resolved.spec, null, 2)}</pre>
            )}
            <div className="chart-notes">
              {resolved.notes.map((n, i) => (
                <p key={i}>{n}</p>
              ))}
            </div>
          </>
        )}
      </section>
      <aside className="chart-config">
        <div className="output-actions">
          <button onClick={onDuplicate}>Duplicate chart</button>
          <button className="danger-text" onClick={onDelete}>Delete chart</button>
        </div>
        <Text
          label="Chart name"
          value={chart.name}
          onChange={(name) => onChange({ ...chart, name })}
        />
        <Select
          label="Input recipe"
          value={chart.inputRecipeId}
          options={project.recipes.map((r) => ({ value: r.id, label: r.name }))}
          onChange={(inputRecipeId) => onChange({ ...chart, inputRecipeId })}
        />
        {chart.layers.map((layer, i) => (
          <fieldset className="subform" key={layer.id}>
            <legend>Layer {i + 1}</legend>
            <Text
              label="Layer / panel label"
              value={layer.label || ""}
              onChange={(v) =>
                setLayer(i, "label", v.slice(0, 120) || undefined)
              }
            />
            <Select
              label="Chart family"
              value={layer.mark}
              options={[
                "scatter",
                "line",
                "bar",
                "count",
                "histogram",
                "box",
                "heatmap",
                "rule",
                { value: "errorbar", label: "Error bars (summary)" },
                { value: "errorband", label: "Uncertainty band (summary)" },
                { value: "pie", label: "Pie" },
                { value: "donut", label: "Donut" },
                { value: "map_points", label: "Point map" },
                { value: "choropleth", label: "Choropleth map" },
              ]}
              onChange={(v) => changeMark(i, v as Layer["mark"])}
            />
            {canOrient(layer.mark) && (
              <Select
                label="Orientation"
                value={layer.orientation || "vertical"}
                options={[
                  { value: "vertical", label: "Vertical" },
                  { value: "horizontal", label: "Horizontal" },
                ]}
                onChange={(v) => setLayer(i, "orientation", v)}
              />
            )}
            {canOrient(layer.mark) && (
              <Select
                label="Bar stacking"
                value={layer.stack || "auto"}
                options={[
                  { value: "auto", label: "Auto" },
                  { value: "none", label: "Overlay (no stacking)" },
                  ...(layer.mark !== "histogram"
                    ? [{ value: "grouped", label: "Grouped / side-by-side" }]
                    : []),
                  { value: "zero", label: "Stacked" },
                  { value: "normalize", label: "Percentage stacked" },
                  { value: "center", label: "Centered stack" },
                ]}
                onChange={(v) =>
                  setLayer(i, "stack", v === "auto" ? undefined : v)
                }
              />
            )}
            <Text
              label="Layer opacity (0–1)"
              type="number"
              value={layer.opacity ?? (layer.mark === "errorband" ? 0.25 : 1)}
              onChange={(v) =>
                setLayer(i, "opacity", Math.max(0, Math.min(1, v)))
              }
            />
            {["line", "rule", "errorbar", "errorband"].includes(layer.mark) && (
              <details open>
                <summary>Line styling & uncertainty</summary>
                <Select
                  label="Line dash"
                  value={
                    layer.lineDash ||
                    (layer.mark === "rule" ? "dashed" : "solid")
                  }
                  options={["solid", "dashed", "dotted", "dashdot"]}
                  onChange={(v) => setLayer(i, "lineDash", v)}
                />
                <Text
                  label="Line width"
                  type="number"
                  value={layer.lineWidth || 2}
                  onChange={(v) =>
                    setLayer(i, "lineWidth", Math.max(0.5, Math.min(12, v)))
                  }
                />
                {["line", "errorband"].includes(layer.mark) && (
                  <>
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={!!layer.pointMarkers}
                        onChange={(e) =>
                          setLayer(i, "pointMarkers", e.target.checked)
                        }
                      />
                      Show point markers
                    </label>
                    <ColumnSelect
                      label="Dash by group"
                      columns={columns}
                      value={layer.strokeDashField || ""}
                      optional
                      onChange={(v) =>
                        setLayer(i, "strokeDashField", v || undefined)
                      }
                    />
                    <p>
                      Dash and marker shape provide alternatives to color. Use
                      More encodings → shape field for group-based markers.
                    </p>
                  </>
                )}
                {["errorbar", "errorband"].includes(layer.mark) && (
                  <>
                    <Select
                      label="Uncertainty method"
                      value={layer.uncertainty?.method || "se"}
                      options={[
                        { value: "sd", label: "Mean ± sample SD" },
                        { value: "se", label: "Mean ± standard error" },
                        {
                          value: "ci_normal",
                          label: "Normal confidence interval for mean",
                        },
                      ]}
                      onChange={(v) =>
                        setLayer(i, "uncertainty", {
                          multiplier: 1,
                          confidence: 95,
                          ...layer.uncertainty,
                          method: v,
                        })
                      }
                    />
                    {layer.uncertainty?.method === "ci_normal" ? (
                      <Select
                        label="Confidence level"
                        value={String(layer.uncertainty.confidence)}
                        options={["90", "95", "99"]}
                        onChange={(v) =>
                          setLayer(i, "uncertainty", {
                            ...layer.uncertainty,
                            confidence: Number(v),
                          })
                        }
                      />
                    ) : (
                      <Text
                        label="SD / SE multiplier"
                        type="number"
                        value={layer.uncertainty?.multiplier || 1}
                        onChange={(v) =>
                          setLayer(i, "uncertainty", {
                            method: "se",
                            confidence: 95,
                            ...layer.uncertainty,
                            multiplier: Math.max(0.01, Math.min(10, v)),
                          })
                        }
                      />
                    )}
                    <p>
                      Computed from observations, grouped by X and mapped
                      groups. Missing Y is counted and excluded; bounds need two
                      valid observations. Normal CIs assume independent
                      observations and a normal approximation. No bootstrap.
                      Inspect Statistical tables for n, missing, mean, SD, SE,
                      and bounds.
                    </p>
                  </>
                )}
              </details>
            )}
            {layer.mark==="heatmap" && <p className="muted">X and Y locate the cell. Choose a Color field to show a value or its summary. Count uses every row with both coordinates.</p>}
            {layer.mark === "rule" ? (
              <Text
                label="Reference value"
                type="number"
                value={layer.constant ?? 0}
                onChange={(v) => setLayer(i, "constant", v)}
              />
            ) : (
              <>
                <ColumnSelect
                  label={
                    layer.mark === "map_points"
                      ? "Longitude"
                      : layer.mark === "choropleth"
                        ? "Region key column"
                        : isPieMark(layer.mark)
                          ? "Category"
                          : layer.mark === "histogram"
                            ? "Binned field"
                            : ["bar", "count"].includes(layer.mark)
                              ? "Category / first field"
                              : "X encoding"
                  }
                  value={layer.x || ""}
                  columns={columns}
                  onChange={(v) => setLayer(i, "x", v)}
                />
                {!["count", "histogram"].includes(layer.mark) &&
                  !(
                    (layer.mark === "choropleth" || isPieMark(layer.mark)) &&
                    layer.aggregate === "count"
                  ) && (
                    <ColumnSelect
                      label={
                        layer.mark === "map_points"
                          ? "Latitude"
                          : layer.mark === "choropleth"
                            ? "Map value"
                            : isPieMark(layer.mark)
                              ? "Slice value"
                              : layer.mark === "bar"
                                ? "Value"
                                : "Y encoding"
                      }
                      value={layer.y || ""}
                      columns={columns}
                      onChange={(v) => setLayer(i, "y", v)}
                    />
                  )}
                {layer.mark !== "choropleth" && !isPieMark(layer.mark) && (
                  <ColumnSelect
                    label={layer.mark==="heatmap" ? "Color field · cell value" : "Color field"}
                    value={layer.color || ""}
                    columns={columns}
                    optional
                    onChange={(v) => setLayer(i, "color", v || undefined)}
                  />
                )}
                {!isPieMark(layer.mark) && (
                  <details>
                    <summary>More encodings</summary>
                    <Multi
                      label="Tooltip fields"
                      columns={columns}
                      value={layer.tooltip || columns.map((c) => c.id)}
                      onChange={(v) => setLayer(i, "tooltip", v)}
                    />
                    {(layer.mark === "choropleth"
                      ? []
                      : (["size", "shape", "detail"] as const)
                    ).map((k) => (
                      <ColumnSelect
                        key={k}
                        label={`${k} field`}
                        value={layer[k] || ""}
                        columns={columns}
                        optional
                        onChange={(v) => setLayer(i, k, v || undefined)}
                      />
                    ))}
                  </details>
                )}
                {layer.mark === "histogram" && (
                  <Text
                    label="Bin width · [start, end)"
                    type="number"
                    value={layer.binWidth || 5}
                    onChange={(v) => setLayer(i, "binWidth", v)}
                  />
                )}{" "}
                {["bar", "heatmap", "choropleth", "pie", "donut"].includes(
                  layer.mark,
                ) && (
                  <Select
                    label="Visible statistical transformation"
                    value={layer.aggregate || ""}
                    options={[
                      { value: "", label: "Explicit values (no aggregation)" },
                      "count",
                      "sum",
                      ...(!isPieMark(layer.mark)
                        ? ["mean", "median", "min", "max"]
                        : []),
                    ]}
                    onChange={(v) => setLayer(i, "aggregate", v || undefined)}
                  />
                )}
              </>
            )}
            {isPieMark(layer.mark) ? (
              <label className="check">
                <input
                  type="checkbox"
                  checked={layer.showPercent !== false}
                  onChange={(e) => setLayer(i, "showPercent", e.target.checked)}
                />
                Show percentage labels
              </label>
            ) : (
              <>
                <ColorInput
                  label="Constant color (when unmapped)"
                  value={layer.constantColor || "#277c6c"}
                  onChange={(v) => setLayer(i, "constantColor", v)}
                />
                <Text
                  label="Constant mark size (when unmapped)"
                  type="number"
                  value={layer.constantSize || 65}
                  onChange={(v) => setLayer(i, "constantSize", v)}
                />
              </>
            )}
            {chart.layers.length > 1 && (
              <button
                onClick={() =>
                  onChange({
                    ...chart,
                    layers: chart.layers.filter((_, j) => j !== i),
                  })
                }
              >
                Remove layer
              </button>
            )}
          </fieldset>
        ))}
        {!circular && chart.layers.length < 10 && (
          <button
            onClick={() =>
              onChange({
                ...chart,
                layers: [
                  ...chart.layers,
                  {
                    id: uid("layer"),
                    mark: mapping ? "map_points" : "rule",
                    constant: 0,
                    ...(mapping
                      ? {
                          x: columns.find((c) =>
                            /^(lon|lng|longitude)$/i.test(c.name),
                          )?.id,
                          y: columns.find((c) =>
                            /^(lat|latitude)$/i.test(c.name),
                          )?.id,
                        }
                      : {}),
                  },
                ],
              })
            }
          >
            <Plus size={14} />
            Add layer
          </button>
        )}
        {mapping && (
          <MapControls
            chart={chart}
            onChange={onChange}
            spec={resolved?.spec}
          />
        )}
        {!mapping && !circular && (
          <details>
            <summary>Facets & scales</summary>
            {chart.layers.some(
              (l) => canOrient(l.mark) && l.orientation === "horizontal",
            ) && (
              <p>
                Axis settings follow fields: authored X is the category/bin axis
                (vertical on horizontal bars); authored Y is the value/count
                axis (horizontal).
              </p>
            )}
            <ColumnSelect
              label="Facet rows"
              value={chart.facetRow || ""}
              columns={columns}
              optional
              onChange={(v) => onChange({ ...chart, facetRow: v || undefined })}
            />
            <ColumnSelect
              label="Facet columns"
              value={chart.facetColumn || ""}
              columns={columns}
              optional
              onChange={(v) =>
                onChange({ ...chart, facetColumn: v || undefined })
              }
            />
            {["xLog", "yLog", "zero"].map((k) => (
              <label className="check" key={k}>
                <input
                  type="checkbox"
                  checked={
                    k === "zero"
                      ? chart.scales.zero !== false
                      : !!(chart.scales as any)[k]
                  }
                  onChange={(e) => scale(k, e.target.checked)}
                />
                {k === "zero"
                  ? "Zero baseline"
                  : k === "xLog"
                    ? "Logarithmic x"
                    : "Logarithmic y"}
              </label>
            ))}
            {(["xTitle", "yTitle"] as const).map((k) => (
              <Text
                key={k}
                label={
                  k === "xTitle"
                    ? "X axis title / units"
                    : "Y axis title / units"
                }
                value={chart.scales[k] || ""}
                onChange={(v) => scale(k, v)}
              />
            ))}
            {(["xDomain", "yDomain"] as const).map((k) => (
              <DomainInput key={chart.id+k} axis={k[0]} value={chart.scales[k]}
                onChange={v=>scale(k,v)} />
            ))}
          </details>
        )}
        <details>
          <summary>Data roles & category order</summary>
          <p>
            Numeric values can be categories without changing their storage
            type. Add a Set category order step to this chart's input recipe;
            the order then applies to all its charts and legends.
          </p>
          {columns.map((c) => (
            <div key={c.id}>
              <strong>{c.name}</strong> · {c.type} / {c.role}
              {c.levels?.length ? (
                <small> · {c.levels.join(" → ")}</small>
              ) : null}
              <button onClick={() => onCategory(c.id)}>
                Set role / order: {c.name}
              </button>
            </div>
          ))}
        </details>

        <StyleControls chart={chart} onChange={onChange} />
        <Field label="Caption / limitations">
          <textarea
            value={chart.annotations}
            onChange={(e) =>
              onChange({ ...chart, annotations: e.target.value })
            }
          />
        </Field>
        {!mapping && !circular && (
          <button onClick={() => onExtract(chart)}>
            Extract transformation as recipe
          </button>
        )}
      </aside>
    </div>
  );
}

function DomainInput({axis,value,onChange}:{axis:string;value?:number[];onChange:(v?:number[])=>void}) {
  const [draft,setDraft]=useState<string>();
  const raw=draft ?? value?.join(",") ?? "";
  const parts=raw.split(",");
  const valid=parts.length===2 && parts.every(x=>x.trim() && Number.isFinite(Number(x))) && Number(parts[0])<Number(parts[1]);
  return <Field label={axis.toUpperCase()+" domain (min,max; blank = auto)"}>
    <input value={raw} aria-invalid={!!raw && !valid}
      onBlur={()=>setDraft(undefined)}
      onChange={e=>{
        const next=e.target.value;
        setDraft(next);
        const a=next.split(",");
        if(!next) onChange();
        else if(a.length===2 && a.every(x=>x.trim() && Number.isFinite(Number(x))) && Number(a[0])<Number(a[1])) onChange(a.map(Number));
      }}/>
    {!!raw && !valid && <small>Enter a minimum and a larger maximum separated by a comma.</small>}
  </Field>;
}
