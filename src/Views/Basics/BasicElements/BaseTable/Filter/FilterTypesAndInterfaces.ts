import { FieldTypes } from "../../../../../Redux/Entities/ProcessManagerEntities";

/* ==========================================================================
 * Filter operators / primitive filter types
 * ========================================================================== */

export type EmptyFilterType = "blank" | "notBlank";

export type TextFilterType =
  | "contains"
  | "notContains"
  | "equals"
  | "notEqual"
  | "startsWith"
  | "endsWith"
  | EmptyFilterType;

export type NumberFilterType =
  | "equals"
  | "notEqual"
  | "lessThan"
  | "lessThanOrEqual"
  | "greaterThan"
  | "greaterThanOrEqual"
  | "inRange"
  | EmptyFilterType;

export type DateFilterType =
  | "equals"
  | "notEqual"
  | "lessThan"
  | "greaterThan"
  | "inRange"
  | EmptyFilterType;

export type BooleanFilterType =
  | "equals"
  | "notEqual"
  | EmptyFilterType;

/* ==========================================================================
 * Filter conditions
 * ========================================================================== */

export type TextFilterCondition =
  | { type: Exclude<TextFilterType, EmptyFilterType>; filter: string }
  | { type: EmptyFilterType };

export type NumberFilterCondition =
  | { type: Exclude<NumberFilterType, "inRange" | EmptyFilterType>; filter: number }
  | { type: "inRange"; filter: number; filterTo: number }
  | { type: EmptyFilterType };

export type DateFilterCondition =
  | { type: Exclude<DateFilterType, "inRange" | EmptyFilterType>; dateFrom: string }
  | { type: "inRange"; dateFrom: string; dateTo: string }
  | { type: EmptyFilterType };

export type BooleanFilterCondition =
  | { type: Exclude<BooleanFilterType, EmptyFilterType>; filter: boolean }
  | { type: EmptyFilterType };

export type FilterConditionInput =
  | TextFilterCondition
  | NumberFilterCondition
  | DateFilterCondition
  | BooleanFilterCondition;

/* ==========================================================================
 * Column filter model
 * ========================================================================== */

export type FilterJoinOperator = "AND" | "OR";

export interface CompoundColumnFilterInput {
  operator: FilterJoinOperator;
  conditions: FilterConditionInput[];
}

export type ColumnFilterInput =
  | FilterConditionInput
  | CompoundColumnFilterInput;

/**
 * Matches filters by the same columnId used in FilterColumnDefinition.columnId.
 */
export type FilterInputModel = Record<string, ColumnFilterInput | undefined>;

/* ==========================================================================
 * Sorting
 * ========================================================================== */

export type SortDirection = "asc" | "desc";

export interface SortInput {
  columnId: string;
  direction: SortDirection;
}

/* ==========================================================================
 * Pagination / row range
 * ========================================================================== */

export interface RowRangeInput {
  startRow: number;
  endRow: number;
}

/* ==========================================================================
 * Column metadata
 * ========================================================================== */

export type FilterColumnQueryType = "name" | "id";

export interface FilterColumnDefinition {
  columnId: string;
  queryType: FilterColumnQueryType;
  queryTable: string;
  queryPivot: string;
  backendFieldType: FieldTypes;
}