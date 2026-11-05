import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { EditorPanel } from "./EditorPanel";
import { FormTree } from "./FormTree";
import { processBuilderTestIds } from "./testIds";

/**
 * The paper in the middle of the left column, without a title: the card of the
 * template stays in place at its top (the head of the tree), and below it the
 * tree of the forms, which hangs under the card with a guide line and is the
 * only part that scrolls when it is too high. New forms come from „Hinzufügen“ (`AddPanel`).
 */
export function StructurePanel({ card }: { card: ReactNode }) {
	return (
		<EditorPanel testId={processBuilderTestIds.structurePanel} header={<Box sx={{ pb: 1 }}>{card}</Box>}>
			<Box sx={{ ml: 1.5, pl: 0.5, borderLeft: 1, borderColor: "divider" }}>
				<FormTree />
			</Box>
		</EditorPanel>
	);
}
