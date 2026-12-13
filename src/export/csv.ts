import { displayValue, type TableResult } from "../engine/core";
const escape = (v:string) => '"' + v.replaceAll('"','""') + '"';
export function tableCSV(t:TableResult) {
  if(t.preview) throw new Error("Run the full table before exporting.");
  return [t.columns.map(c=>escape(c.name)).join(","),
    ...t.rows.map(row=>t.columns.map(c=>row[c.id]===null ? "" : escape(displayValue(row[c.id]))).join(",")),
  ].join("\r\n");
}
