import { Box, Stack } from "@mui/material";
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
 * The three columns under the bar, each component in a paper of its own: left
 * „Aufbau“ (the tree) and below it „Hinzufügen“ (the building blocks), in the middle the form with its fields (or the
 * preview), right „Eigenschaften“ of the chosen field. Each side column is a
 * stack, so that a further paper can be added below it. In the preview the
 * right column and „Hinzufügen“ are gone.
 */
export function EditorColumns({ mode, previewInputs }: { mode: EditorMode; previewInputs: ReturnType<typeof usePreviewInputs> }) {
	const preview = mode === "preview";
	return (
		<Box
			data-testid={processBuilderTestIds.columns}
			sx={{ display: "grid", gridTemplateColumns: preview ? "minmax(200px, 300px) minmax(0, 1fr)" : "minmax(200px, 300px) minmax(0, 1fr) minmax(260px, 360px)", gap: 2, alignItems: "stretch" }}
		>
			<Stack spacing={2}>
				<StructurePanel />
				{!preview && <AddPanel />}
			</Stack>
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
