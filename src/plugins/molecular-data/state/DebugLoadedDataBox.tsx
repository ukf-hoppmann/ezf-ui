import { Box } from "@mui/material";
import { molecularDataApi } from "../api";
import { useLoadedState } from "./useLoadedState";

/**
 * TEST ONLY: the debug endpoint `getSnvTable` is injected here (not in
 * `api.ts`) so that removing this file removes everything. The argument is
 * the generation of the loaded data, so a new load fetches the table again.
 */
const debugApi = molecularDataApi.injectEndpoints({
	endpoints: (build) => ({
		debugGetSnvTable: build.query<unknown, number>({
			query: () => ({ url: "getSnvTable" }),
		}),
	}),
});

/**
 * TEST ONLY: shows the loaded state and the loaded variants as raw JSON text
 * in boxes. Remove by deleting this file and its use in
 * `pages/FilterPage.tsx` (2 lines).
 */
export function DebugLoadedDataBox() {
	const state = useLoadedState();
	const generation = state.status === "loaded" ? state.generation : undefined;
	const table = debugApi.useDebugGetSnvTableQuery(generation ?? 0, { skip: generation === undefined });
	const stateText = state.status === "error" ? String(state.error) : JSON.stringify(state, null, 2);
	const tableText =
		table.error !== undefined
			? `Error: ${JSON.stringify(table.error, null, 2)}`
			: table.data === undefined
				? "(no variants loaded)"
				: JSON.stringify(table.data, null, 2);
	const sx = { flex: 1, minWidth: 0, m: 0, p: 2, border: "1px dashed", borderColor: "divider", overflow: "auto", maxHeight: 400, fontSize: 12 };
	return (
		<Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
			<Box component="pre" data-testid="molecular-data.debug-loaded-data" sx={sx}>
				{stateText}
			</Box>
			<Box component="pre" data-testid="molecular-data.debug-variants" sx={sx}>
				{tableText}
			</Box>
		</Box>
	);
}
