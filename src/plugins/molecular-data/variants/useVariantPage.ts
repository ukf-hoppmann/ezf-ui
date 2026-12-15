import { skipToken } from "@reduxjs/toolkit/query";
import { useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { requestErrorCode, useViewLink } from "../../../core";
import { useGetSnvColumnsQuery, useGetSnvTableQuery } from "../api";
import { useLoadedState } from "../state/useLoadedState";
import type { SnvColumn, SnvPatientRef, SnvRow } from "../types";

/** The page sizes on offer, as in AG Grid. */
export const pageSizes = [10, 25, 50, 100] as const;
export const defaultPageSize = 25;
/** The answer code of the backend for "nothing is loaded". */
const nothingLoadedCode = "snv_cache_not_found";

const pageParameter = "page";
const sizeParameter = "size";

/** What the page of the variants shows, with the actions to turn pages. */
export type VariantPage =
	/** The loaded state is not known yet. */
	| { status: "pending" }
	/** Nothing is loaded (state `none`, or the backend answers `snv_cache_not_found`). */
	| { status: "none" }
	/** Columns or page are on their way and there is nothing older to show. */
	| { status: "loading" }
	/** A request failed (not `snv_cache_not_found`); `retry` asks again. */
	| { status: "error"; error: unknown; retry: () => void }
	| {
			status: "ready";
			rows: SnvRow[];
			columns: SnvColumn[];
			patients: SnvPatientRef[];
			total: number;
			/** 1-based, within `1..pageCount`. */
			page: number;
			size: number;
			pageCount: number;
			/** True while the next page or the columns load; the previous page stays meanwhile. */
			loading: boolean;
			setPage: (page: number) => void;
			setSize: (size: number) => void;
	  };

/** A whole number from 1, else `undefined`. */
function positiveInteger(text: string | null): number | undefined {
	return text !== null && /^[1-9][0-9]*$/.test(text) ? Number(text) : undefined;
}

/**
 * The data of the page "Varianten": page and size from the URL (rule 2.5 of the
 * scope `plugins`: changing them navigates), columns and page of the loaded
 * generation. A page that reports another generation gets the columns of that
 * generation first. A page beyond the last one moves to the last page.
 */
export function useVariantPage(): VariantPage {
	const loaded = useLoadedState();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const viewLink = useViewLink();

	const sizeValue = positiveInteger(searchParams.get(sizeParameter));
	const size = pageSizes.find((candidate) => candidate === sizeValue) ?? defaultPageSize;
	const page = positiveInteger(searchParams.get(pageParameter)) ?? 1;

	const generation = loaded.status === "loaded" ? loaded.generation : undefined;
	const table = useGetSnvTableQuery(generation === undefined ? skipToken : { generation, startRow: (page - 1) * size, endRow: page * size });
	// Columns belong to the generation the page reports, which can be newer than the loaded state.
	const columnsGeneration = table.currentData?.generation ?? generation;
	const columns = useGetSnvColumnsQuery(columnsGeneration ?? skipToken);

	const total = table.currentData?.total;
	const pageCount = total === undefined ? undefined : Math.max(1, Math.ceil(total / size));
	const beyondLast = pageCount !== undefined && page > pageCount;

	const goTo = useCallback(
		(nextPage: number, nextSize: number, replace = false) => {
			const view: Record<string, string> = {};
			if (nextPage !== 1) view[pageParameter] = String(nextPage);
			if (nextSize !== defaultPageSize) view[sizeParameter] = String(nextSize);
			void navigate(viewLink(undefined, undefined, view), { replace });
		},
		[navigate, viewLink],
	);

	useEffect(() => {
		if (beyondLast) goTo(pageCount, size, true);
	}, [beyondLast, pageCount, size, goTo]);

	const setPage = useCallback((next: number) => goTo(Math.max(1, Math.floor(next)), size), [goTo, size]);
	const setSize = useCallback((next: number) => goTo(Math.floor(((page - 1) * size) / next) + 1, next), [goTo, page, size]);

	if (loaded.status === "pending") return { status: "pending" };
	if (loaded.status === "error") return { status: "error", error: loaded.error, retry: loaded.retry };
	if (loaded.status === "none") return { status: "none" };

	const failure = table.isError ? table.error : columns.isError ? columns.error : undefined;
	if (failure !== undefined) {
		if (requestErrorCode(failure) === nothingLoadedCode) return { status: "none" };
		return { status: "error", error: failure, retry: () => void Promise.all([table.isError && table.refetch(), columns.isError && columns.refetch()]) };
	}

	const data = table.data;
	const columnList = columns.data;
	if (!data || !columnList || beyondLast) return { status: "loading" };
	return {
		status: "ready",
		rows: data.rows,
		columns: columnList.columns,
		patients: loaded.patients,
		total: data.total,
		page,
		size,
		pageCount: Math.max(1, Math.ceil(data.total / size)),
		loading: table.isFetching || columns.isFetching,
		setPage,
		setSize,
	};
}
