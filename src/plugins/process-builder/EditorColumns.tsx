import { Box, Stack } from "@mui/material";
import type { ReactNode } from "react";
import { AddPanel } from "./AddPanel";
import { EditorPanel } from "./EditorPanel";
import { FormEditorPanel } from "./FormEditorPanel";
import { PreviewPanel } from "./PreviewPanel";
import { PropertiesPanel } from "./PropertiesPanel";
import { StructurePanel } from "./StructurePanel";
import { processBuilderTestIds } from "./testIds";
import type { usePreviewInputs } from "./usePreviewInputs";
import type { EditorMode } from "./usePreviewMode";

/**
 * The three columns of the editor, each component in a paper of its own: the
 * left column holds the card of the template (`card`) with the tree
 * (`StructurePanel`) and below it „Hinzufügen“ (the building blocks) in a
 * scroll area of its own, and the foot (`footer`) fixed at its lower edge; in
 * the middle the form with its fields (or the preview), right „Eigenschaften“
 * of the chosen field. The columns are equally high: the left one takes the
 * height the others give and scrolls inside. In the preview the right column
 * and „Hinzufügen“ are gone.
 */
export function EditorColumns({ mode, previewInputs, card, footer }: { mode: EditorMode; previewInputs: ReturnType<typeof usePreviewInputs>; card: ReactNode; footer: ReactNode }) {
	const preview = mode === "preview";
	return (
		<Box
			data-testid={processBuilderTestIds.columns}
			sx={{ display: "grid", gridTemplateColumns: preview ? "minmax(200px, 300px) minmax(0, 1fr)" : "minmax(200px, 300px) minmax(0, 1fr) minmax(260px, 360px)", gap: 2, alignItems: "stretch" }}
		>
			{/* `height: 0` with `min-height: 100%`: the column does not widen the row by its content, it takes the height the other columns give. */}
			<Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: 0, minHeight: "100%" }}>
				<Box sx={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2, p: 0.5, m: -0.5 }}>
					<StructurePanel card={card} />
					{!preview && <AddPanel />}
				</Box>
				{footer}
			</Box>
			<Stack spacing={2}>
				<EditorPanel>{preview ? <PreviewPanel inputs={previewInputs} /> : <FormEditorPanel />}</EditorPanel>
			</Stack>
			{!preview && (
				<Stack spacing={2}>
					<PropertiesPanel />
				</Stack>
			)}
		</Box>
	);
}
