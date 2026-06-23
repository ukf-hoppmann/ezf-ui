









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