import { FieldTypes } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { ColumnFilterInput, FilterConditionInput, FilterJoinOperator } from "./TableFilterJsonBuilder";



export function buildFilterExpression(
  filter: ColumnFilterInput,
  backendFieldType: FieldTypes,
): string {
  const conditions = filter.conditions?.length ? filter.conditions : [filter];
  const expressions = conditions.map((condition) =>
    buildConditionExpression(condition, backendFieldType),
  );

  return filter.operator
    ? expressions.join(`+${filter.operator}+`)
    : expressions[0] ?? "";
}

export function buildConditionExpression(
  condition: FilterConditionInput,
  backendFieldType: FieldTypes,
): string {
  if (condition.type === "blank" || condition.type === "notBlank") {
    return condition.type;
  }

  switch (backendFieldType) {
    case FieldTypes.Bool:
      return `equals+${condition.filter ?? condition.type}`;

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

export function buildBaseConditionExpression(condition: FilterConditionInput): string {
  return condition.filter == null
    ? condition.type
    : `${condition.type}+${condition.filter}`;
}

export function buildNumberConditionExpression(condition: FilterConditionInput): string {
  if (condition.type === "inRange") {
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

export function buildDateConditionExpression(condition: FilterConditionInput): string {
  const dateFrom = condition.dateFrom?.split(" ")[0];
  const dateTo = condition.dateTo?.split(" ")[0];

  if (condition.type === "inRange") {
    return [
      "greaterThanOrEqual",
      dateFrom,
      "AND",
      "lessThanOrEqual",
      dateTo,
    ].join("+");
  }

  return `${condition.type}+${dateFrom}`;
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