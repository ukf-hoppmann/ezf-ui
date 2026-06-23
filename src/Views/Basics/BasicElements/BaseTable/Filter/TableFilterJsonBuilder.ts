
import {
  Column,
  Endrow,
  Filtering,
  Sorting,
  Startrow,
  TableFilterQuery,
  TableFilterRoot,
} from "../../../../../Redux/Entities/FilterEntities";
import { FieldTypes } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { buildConjunctions, buildFilterExpression } from "./FilterHelper";
import { FilterColumnQueryType, FilterInputModel, FilterJoinOperator, RowRangeInput, SortInput } from "./FilterTypesAndInterfaces";

// export type SortDirection = "asc" | "desc";
// export type FilterJoinOperator = "AND" | "OR";

// export interface FilterConditionInput {
//   type: string;
//   filter?: string | number | boolean;
//   filterTo?: number;
//   dateFrom?: string;
//   dateTo?: string;
// }

// export interface ColumnFilterInput extends FilterConditionInput {
//   operator?: FilterJoinOperator;
//   conditions?: FilterConditionInput[];
// }

// /** Matches filters by the same columnId used in FilterColumnDefinition.columnId. */
// export type FilterInputModel = Record<string, ColumnFilterInput | undefined>;

// export interface SortInput {
//   columnId: string;
//   direction: SortDirection;
// }

// export interface RowRangeInput {
//   startRow: number;
//   endRow: number;
// }

// type FilterColumnQueryType = "name" | "id"

export interface FilterColumnDefinition {
  columnId: string;
  queryType: FilterColumnQueryType
  queryTable: string;
  queryPivot: string;
  backendFieldType: FieldTypes;
}

export interface JsonFilterBuilderInput {
  tableParam: string;
  contextParams?: string[];
  filtersByColumnId: FilterInputModel;
  filterConjunctions?: FilterJoinOperator[];
  sorts: SortInput[];
  rows?: RowRangeInput;
  columns: FilterColumnDefinition[];
}

/**
 * Builds the complete backend URL parameter string from normalized filter data.
 */
export function buildJsonFilterUrl(input: JsonFilterBuilderInput): string {
  const query = buildTableFilterQuery(input);
  const encodedFilter = window.btoa(JSON.stringify(query));

  return [
    input.tableParam,
    ...(input.contextParams ?? []),
    `filter=${encodedFilter}`,
  ].join("&");
}

export function buildTableFilterQuery(input: JsonFilterBuilderInput): TableFilterRoot {
  const filtering = buildFiltering(input.filtersByColumnId, input.columns, input.filterConjunctions);
  const sorting = buildSorting(input.sorts, input.columns);
  const startrow = buildStartRow(input.rows);
  const endrow = buildEndRow(input.rows);

  const tablefilterquery: TableFilterQuery = {
    type: "object",
    properties: {
      sorting,
      filtering,
      startrow,
      endrow,
    },
    required: [],
  };

  return { tablefilterquery };
}

function buildFiltering(
  filters: FilterInputModel,
  columns: FilterColumnDefinition[],
  filterConjunctions?: FilterJoinOperator[],
): Filtering {
  const columnsById = new Map(columns.map((column) => [column.columnId, column]));

  const filterColumns: Column[] = Object.entries(filters).flatMap(
    ([columnId, filter]) => {
      const column = columnsById.get(columnId);
      if (!column || !filter) return [];

      return {
        type: column.queryType,
        table: column.queryTable,
        pivot: column.queryPivot,
        expression: buildFilterExpression(filter, column.backendFieldType),
      };
    },
  );

  return {
    type: "object",
    description: "",
    conjunctions: buildConjunctions(filterColumns.length, filterConjunctions),
    columns: filterColumns,
  };
}

function buildSorting(
  sorts: SortInput[],
  columns: FilterColumnDefinition[],
): Sorting | null {
  const firstSort = sorts[0];
  if (!firstSort) return null;

  const column = columns.find((item) => item.columnId === firstSort.columnId);
  if (!column) return null;

  return {
    type: column.queryType,
    column: column.queryPivot,
    order: firstSort.direction,
  };
}

function buildStartRow(rows?: RowRangeInput): Startrow | null {
  if (!rows) return null;

  return {
    type: "integer",
    description: "",
    minimum: rows.startRow === 0 ? rows.startRow : rows.startRow + 1,
  };
}

function buildEndRow(rows?: RowRangeInput): Endrow | null {
  if (!rows) return null;

  return {
    type: "integer",
    description: "",
    maximum: rows.endRow,
  };
}