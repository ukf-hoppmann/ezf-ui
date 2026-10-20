import type { IGetRowsParams } from "ag-grid-community";
import type { ColumnFilter, FilterCondition, FilterOperator, JoinOperator, TableRequest } from "../types";

type AgFilterEntry = {
	type?: FilterOperator;
	filter?: string | number | null;
	filterTo?: string | number | null;
	dateFrom?: string | null;
	dateTo?: string | null;
	operator?: JoinOperator;
	conditions?: AgFilterEntry[];
};

/** A date without its time; ag-grid delivers `YYYY-MM-DD hh:mm:ss`. */
function dateOnly(value: string | null | undefined): string | undefined {
	return value ? value.split(" ")[0] : undefined;
}

function condition(entry: AgFilterEntry): FilterCondition {
	const value = entry.filter ?? dateOnly(entry.dateFrom);
	const valueTo = entry.filterTo ?? dateOnly(entry.dateTo);
	return {
		operator: entry.type as FilterOperator,
		...(value !== undefined && value !== null ? { value } : {}),
		...(valueTo !== undefined && valueTo !== null ? { valueTo } : {}),
	};
}

function columnFilter(entry: AgFilterEntry): ColumnFilter {
	if (entry.conditions && entry.operator) {
		return { join: entry.operator, conditions: entry.conditions.map(condition) };
	}
	return condition(entry);
}

/** Turns the parameters of a block request of the grid into the neutral request of the table. */
export function requestFromAgGrid(params: Pick<IGetRowsParams, "startRow" | "endRow" | "sortModel" | "filterModel">): TableRequest {
	const filters: Record<string, ColumnFilter> = {};
	for (const [columnId, entry] of Object.entries((params.filterModel ?? {}) as Record<string, AgFilterEntry | null>)) {
		if (entry) filters[columnId] = columnFilter(entry);
	}
	return {
		rows: { startRow: params.startRow, endRow: params.endRow },
		sort: params.sortModel.map((item) => ({ columnId: item.colId, direction: item.sort })),
		filters,
	};
}
