import { Box } from "@mui/material";
import { useLoadedState } from "./useLoadedState";

/**
 * TEST ONLY: shows the loaded state as raw JSON text in a box. Remove by
 * deleting this file and its use in `pages/FilterPage.tsx` (2 lines).
 */
export function DebugLoadedDataBox() {
	const state = useLoadedState();
	const text = state.status === "error" ? String(state.error) : JSON.stringify(state, null, 2);
	return (
		<Box
			component="pre"
			data-testid="molecular-data.debug-loaded-data"
			sx={{ m: 0, p: 2, border: "1px dashed", borderColor: "divider", overflow: "auto", maxHeight: 400, fontSize: 12 }}
		>
			{text}
		</Box>
	);
}
