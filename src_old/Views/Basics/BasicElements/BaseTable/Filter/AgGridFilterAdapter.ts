import { IGetRowsParams } from "ag-grid-community";
import { buildJsonFilterUrl, FilterColumnDefinition, JsonFilterBuilderInput } from "./TableFilterJsonBuilder";
import { ColDef } from "../BaseTable";
import { FilterInputModel } from "./FilterTypesAndInterfaces";


interface AgGridFilterAdapterInput {
  rowParams: IGetRowsParams;
  colDefs: ColDef[];
  searchPrefix: string;
  isCount: boolean;
}

export function createJsonFilterFromAgGridParams(
  input: AgGridFilterAdapterInput,
): string {
  return buildJsonFilterUrl(adaptAgGridParamsToJsonFilterInput(input));
}

export function adaptAgGridParamsToJsonFilterInput({
  rowParams,
  colDefs,
  searchPrefix,
  isCount,
}: AgGridFilterAdapterInput): JsonFilterBuilderInput {

  // console.log("ag-grid filterModel", rowParams.filterModel);
  // console.log("ag-grid sortModel", rowParams.sortModel);


  const agGridQuery = {
    tableParam: "table=patients",
    contextParams: searchPrefix === "table=patients" ? [] : [searchPrefix],
    filtersByColumnId: rowParams.filterModel as FilterInputModel,
    sorts: isCount
      ? []
      : rowParams.sortModel.map((sort) => ({
          columnId: sort.colId,
          direction: sort.sort,
        })),
    rows: isCount
      ? undefined
      : {
          startRow: rowParams.startRow,
          endRow: rowParams.endRow,
        },
    columns: adaptColDefsToFilterColumns(colDefs, searchPrefix),
  };
  
  return agGridQuery
}

function adaptColDefsToFilterColumns(
  colDefs: ColDef[],
  searchPrefix: string,
): FilterColumnDefinition[] {
  const isPatientTable = searchPrefix === "table=patients";

  return colDefs.flatMap((colDef) => {
    if (!colDef.colId || !colDef.context?.backendFieldType) return [];

    const isPatientColumn = isPatientTable || colDef.colId.startsWith("patient.");
    const backendFieldType = colDef.context.backendFieldType;

    if (isPatientColumn) {
      return {
        columnId: colDef.colId,
        queryType: "name",
        queryTable: "patients",
        queryPivot: isPatientTable
          ? colDef.colId
          : colDef.colId.replace(/^patient\./, ""),
        backendFieldType,
      };
    }

    return {
      columnId: colDef.colId,
      queryType: "id",
      queryTable: backendFieldType,
      queryPivot: colDef.colId,
      backendFieldType,
    };
  });
}