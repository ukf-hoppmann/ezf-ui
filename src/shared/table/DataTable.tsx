import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { createStandardAdapter, type StandardQuery } from "./adapter/standard";
import { agGridLocale } from "./agGrid/locale";
import { Table, type TableProps } from "./Table";
import type { Page, TableAdapter, TableRequest } from "./types";

type CommonProps<T> = Omit<TableProps<T>, "load">;

/** Without an adapter: the standard adapter for the current backend, for the backend table `table`. */
type WithStandardAdapter<T> = CommonProps<T> & {
	table: string;
	adapter?: undefined;
	load: (query: StandardQuery, request: TableRequest) => Promise<Page<T>>;
};

/** With an adapter: whatever it translates to is handed to `load`. */
type WithOwnAdapter<T, Q> = CommonProps<T> & {
	adapter: TableAdapter<Q>;
	table?: undefined;
	load: (query: Q, request: TableRequest) => Promise<Page<T>>;
};

export type DataTableProps<T, Q = StandardQuery> = WithStandardAdapter<T> | WithOwnAdapter<T, Q>;

/**
 * The way to get the shared table. It uses the standard adapter for the
 * current backend, translates every request with it, and hands the result to
 * `load`; whoever needs something else passes an `adapter`. The grid texts
 * follow the language of the app (`localeText` overrides them); the grid reads
 * them only when it is created, so a change of language builds it anew.
 *
 * `columns` must stay the same array between renders (a constant or `useMemo`).
 * `load` may change on every render; the table keeps its state.
 */
export function DataTable<T, Q = StandardQuery>(props: DataTableProps<T, Q>) {
	// Both variants of the props, read alike: `table` and `adapter` only choose the adapter.
	const { columns, localeText, adapter: givenAdapter, table, load, ...rest } = props as CommonProps<T> & {
		adapter?: TableAdapter<unknown>;
		table?: string;
		load: (query: unknown, request: TableRequest) => Promise<Page<T>>;
	};
	const { i18n } = useTranslation();

	const adapter = useMemo(() => givenAdapter ?? createStandardAdapter({ table: table ?? "" }), [givenAdapter, table]);
	const loadPage = useCallback((request: TableRequest) => load(adapter.translate(request, columns), request), [load, adapter, columns]);
	const language = i18n?.resolvedLanguage ?? i18n?.language;
	const texts = useMemo(() => localeText ?? agGridLocale(language), [localeText, language]);

	return (
		<Table<T>
			// The grid reads its texts only when it is created, so a new language builds it anew (filters and sorting start over).
			key={localeText ? "custom" : language}
			{...rest}
			columns={columns}
			load={loadPage}
			localeText={texts}
		/>
	);
}
