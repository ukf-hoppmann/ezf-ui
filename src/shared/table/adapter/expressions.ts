import type { ColumnFilter, ColumnType, CompoundFilter, FilterCondition } from "../types";

/** The part of a value before the first blank: a date without its time. */
function dateOnly(value: string | number | undefined): string {
	return String(value ?? "").split(" ")[0];
}

function isCompound(filter: ColumnFilter): filter is CompoundFilter {
	return "conditions" in filter;
}

function conditionExpression(condition: FilterCondition, type: ColumnType): string {
	const { operator, value, valueTo } = condition;
	if (operator === "blank" || operator === "notBlank") return operator;
	if (value === undefined) return operator;

	if (operator === "inRange" && valueTo !== undefined) {
		const [from, to] = type === "date" ? [dateOnly(value), dateOnly(valueTo)] : [value, valueTo];
		return ["greaterThanOrEqual", from, "AND", "lessThanOrEqual", to].join("+");
	}
	return `${operator}+${type === "date" ? dateOnly(value) : value}`;
}

/** The filter expression of one column in the backend's notation, e.g. `equals+Meier+OR+equals+Mayer`. */
export function filterExpression(filter: ColumnFilter, type: ColumnType): string {
	if (isCompound(filter)) {
		return filter.conditions.map((condition) => conditionExpression(condition, type)).join(`+${filter.join}+`);
	}
	return conditionExpression(filter, type);
}
