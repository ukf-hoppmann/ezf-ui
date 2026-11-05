import { Box, Stack } from "@mui/material";
import type { ReactNode } from "react";
import { AddPanel } from "./AddPanel";
import { EditorPanel } from "./EditorPanel";
import { FormEditorPanel } from "./FormEditorPanel";
import { PreviewPanel } from "./PreviewPanel";
import { PropertiesPanel } from "./PropertiesPanel";
import { RemovedPanel } from "./RemovedPanel";
import { StructurePanel } from "./StructurePanel";
import { processBuilderTestIds } from "./testIds";
import type { usePreviewInputs } from "./usePreviewInputs";
import type { EditorMode } from "./usePreviewMode";

/**
 * The three columns of the editor, each component in a paper of its own, as
 * high as the page gives them (the page has a fixed height, so nothing makes
 * the page grow). Left from top to bottom: „Hinzufügen“ (the building blocks,
 * always whole), the card of the template with the tree (`StructurePanel`),
 * the only part of the column that scrolls, and the foot (`footer`) of fixed
 * size. In the middle the form with its fields (or the preview), right
 * „Eigenschaften“ of the chosen field and under it „Entfernt“, both accordions
 * (closed: only the head; both open: half the height each; one open: all the
 * rest); each scrolls inside its paper. In the preview the right
 * column and „Hinzufügen“ are gone.
 */
export function EditorColumns({ mode, previewInputs, card, footer }: { mode: EditorMode; previewInputs: ReturnType<typeof usePreviewInputs>; card: ReactNode; footer: ReactNode }) {
	const preview = mode === "preview";
	return (
		<Box
			data-testid={processBuilderTestIds.columns}
			sx={{
				display: "grid",
				gridTemplateColumns: preview ? "minmax(200px, 300px) minmax(0, 1fr)" : "minmax(200px, 300px) minmax(0, 1fr) minmax(260px, 360px)",
				gridTemplateRows: "minmax(0, 1fr)",
				gap: 2,
				flex: "1 1 auto",
				minHeight: 0,
			}}
		>
			<Stack spacing={2} sx={{ minHeight: 0 }}>
				{!preview && (
					<Box sx={{ flexShrink: 0, display: "flex" }}>
						<AddPanel />
					</Box>
				)}
				<StructurePanel card={card} />
				{footer}
			</Stack>
			<Stack spacing={2} sx={{ minHeight: 0 }}>
				<EditorPanel>{preview ? <PreviewPanel inputs={previewInputs} /> : <FormEditorPanel />}</EditorPanel>
			</Stack>
			{!preview && (
				<Stack spacing={2} sx={{ minHeight: 0 }}>
					<PropertiesPanel />
					<RemovedPanel />
				</Stack>
			)}
		</Box>
	);
}
