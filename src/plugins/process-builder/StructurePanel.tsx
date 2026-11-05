import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { EditorPanel } from "./EditorPanel";
import { FormTree } from "./FormTree";
import { processBuilderTestIds } from "./testIds";

/**
 * The paper at the top of the left column, without a title: the card of the
 * template (the head of the tree) and below it the tree of the forms, which
 * hangs under the card with a guide line. New forms come from „Hinzufügen“ (`AddPanel`).
 */
export function StructurePanel({ card }: { card: ReactNode }) {
	return (
		<EditorPanel testId={processBuilderTestIds.structurePanel}>
			{card}
			<Box sx={{ mt: 1, ml: 1.5, pl: 0.5, borderLeft: 1, borderColor: "divider" }}>
				<FormTree />
			</Box>
		</EditorPanel>
	);
}
