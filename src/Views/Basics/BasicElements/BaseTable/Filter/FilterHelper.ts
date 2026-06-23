import { FieldTypes } from "../../../../../Redux/Entities/ProcessManagerEntities";
import {
  ColumnFilterInput,
  CompoundColumnFilterInput,
  DateFilterCondition,
  FilterConditionInput,
  FilterJoinOperator,
  NumberFilterCondition,
} from "./FilterTypesAndInterfaces";

export function buildFilterExpression(
  filter: ColumnFilterInput,
  backendFieldType: FieldTypes,
): string {
  const conditions = isCompoundColumnFilterInput(filter)
    ? filter.conditions
    : [filter];

  const expressions = conditions.map((condition) =>
    buildConditionExpression(condition, backendFieldType),
  );

  return isCompoundColumnFilterInput(filter)
    ? expressions.join(`+${filter.operator}+`)
    : expressions[0] ?? "";
}

export function buildConditionExpression(
  condition: FilterConditionInput,
  backendFieldType: FieldTypes,
): string {
  if (isEmptyFilterCondition(condition)) {
    return condition.type;
  }

  switch (backendFieldType) {
    case FieldTypes.Bool:
      return buildBooleanConditionExpression(condition);

    case FieldTypes.Date:
    case FieldTypes.DateTime:
      return buildDateConditionExpression(condition);

    case FieldTypes.Float:
    case FieldTypes.Integer:
      return buildNumberConditionExpression(condition);

    case FieldTypes.Enum:
    case FieldTypes.String:
    default:
      return buildBaseConditionExpression(condition);
  }
}

export function buildBaseConditionExpression(
  condition: FilterConditionInput,
): string {
  if (!hasFilterValue(condition)) {
    return condition.type;
  }

  return `${condition.type}+${condition.filter}`;
}

export function buildNumberConditionExpression(
  condition: FilterConditionInput,
): string {
  if (isNumberRangeCondition(condition)) {
    return [
      "greaterThanOrEqual",
      condition.filter,
      "AND",
      "lessThanOrEqual",
      condition.filterTo,
    ].join("+");
  }

  return buildBaseConditionExpression(condition);
}

export function buildDateConditionExpression(
  condition: FilterConditionInput,
): string {
  if (!hasDateFrom(condition)) {
    return condition.type;
  }

  const dateFrom = condition.dateFrom.split(" ")[0];

  if (isDateRangeCondition(condition)) {
    return [
      "greaterThanOrEqual",
      dateFrom,
      "AND",
      "lessThanOrEqual",
      condition.dateTo.split(" ")[0],
    ].join("+");
  }

  return `${condition.type}+${dateFrom}`;
}

export function buildBooleanConditionExpression(
  condition: FilterConditionInput,
): string {
  return buildBaseConditionExpression(condition);
}

export function buildConjunctions(
  columnCount: number,
  filterConjunctions?: FilterJoinOperator[],
): string[] {
  const requiredCount = Math.max(columnCount - 1, 0);

  return Array.from(
    { length: requiredCount },
    (_, index) => filterConjunctions?.[index] ?? "AND",
  );
}

function isCompoundColumnFilterInput(
  filter: ColumnFilterInput,
): filter is CompoundColumnFilterInput {
  return "conditions" in filter && Array.isArray(filter.conditions);
}

function isEmptyFilterCondition(condition: FilterConditionInput): boolean {
  return condition.type === "blank" || condition.type === "notBlank";
}

function hasFilterValue(
  condition: FilterConditionInput,
): condition is Extract<FilterConditionInput, { filter: string | number | boolean }> {
  return "filter" in condition;
}

function hasDateFrom(
  condition: FilterConditionInput,
): condition is Extract<DateFilterCondition, { dateFrom: string }> {
  return "dateFrom" in condition;
}

function isDateRangeCondition(
  condition: FilterConditionInput,
): condition is Extract<DateFilterCondition, { type: "inRange" }> {
  return condition.type === "inRange" && "dateFrom" in condition && "dateTo" in condition;
}

function isNumberRangeCondition(
  condition: FilterConditionInput,
): condition is Extract<NumberFilterCondition, { type: "inRange" }> {
  return condition.type === "inRange" && "filter" in condition && "filterTo" in condition;
}