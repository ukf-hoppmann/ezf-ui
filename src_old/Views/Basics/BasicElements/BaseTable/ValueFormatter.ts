import { ValueFormatterParams } from "ag-grid-community";

 export function stringToDateFormatter(params: ValueFormatterParams) {
  const v = (params as ValueFormatterParams)?.value;
  if (v == null) return "";                    // render empty cell for null/undefined
  const d = v instanceof Date ? v : new Date(v); // accept Date, ISO string, timestamp
  if (Number.isNaN(d.getTime())) return String(v ?? ""); // fallback for non-parsable values
  return d.toISOString().split("T")[0]
}


export function stringToDateTimeFormatter(params: ValueFormatterParams) {
  const v = (params as ValueFormatterParams)?.value;
  if (v == null) return "";                    // render empty cell for null/undefined
  const d = v instanceof Date ? v : new Date(v); // accept Date, ISO string, timestamp
  if (Number.isNaN(d.getTime())) return String(v ?? ""); // fallback for non-parsable values
  return d.toISOString().replace("T", " ").split(".")[0]
}
