import { ValueFormatterParams } from "ag-grid-community";

 export function stringToDateFormatter(params: ValueFormatterParams) {
  const v = (params as any)?.value;
  if (v == null) return "";                    // render empty cell for null/undefined
  const d = v instanceof Date ? v : new Date(v); // accept Date, ISO string, timestamp
  if (Number.isNaN(d.getTime())) return String(v ?? ""); // fallback for non-parsable values
  return d.toISOString().split("T")[0]
}


export function stringToDateTimeFormatter(params: ValueFormatterParams) {
  const v = (params as any)?.value;
  if (v == null) return "";                    // render empty cell for null/undefined
  const d = v instanceof Date ? v : new Date(v); // accept Date, ISO string, timestamp
  if (Number.isNaN(d.getTime())) return String(v ?? ""); // fallback for non-parsable values
  return d.toISOString().replace("T", " ").split(".")[0]
}



// export function stringToBoolFormatter(params: ValueFormatterParams): string {
//   const v = (params as any)?.value;
  
//   console.log("FOrmatting: ", v);
//   console.log("The type is", typeof(params));
  
  
  
//   if (v == null) return "false";



//   const vBool = typeof v === "boolean" ? v : v === "true" || v === "1" || v === 1;
//   if (!vBool) return "false";


//   return "true"
  
  
// }