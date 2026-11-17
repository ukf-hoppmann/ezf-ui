import { Box, Stack } from "@mui/material";
import type { ReactNode } from "react";
import { AddPanel } from "../structure/AddPanel";
import { EditorPanel } from "./EditorPanel";
import { FormEditorPanel } from "./FormEditorPanel";
import { PreviewPanel } from "../preview/PreviewPanel";
import { PropertiesPanel } from "../properties/PropertiesPanel";
import { RemovedPanel } from "../structure/RemovedPanel";
import { StructurePanel } from "../structure/StructurePanel";
import { processBuilderTestIds } from "../testIds";
import type { usePreviewInputs } from "../preview/usePreviewInputs";
import type { EditorMode } from "../preview/usePreviewMode";

/** The lowest widths (px) of the columns (left, middle, right) and the gap between them; a narrower window scrolls the page sideways. */
const leftWidth = { min: 200, max: 300 };
const middleMinWidth = 320;
const rightWidth = { min: 260, max: 360 };
const gap = 16;
/** The lowest height (px) of the paper with the form or the preview. */
const middleMinHeight = 240;

/**
 * The three columns of the editor, each component in a paper of its own, as
 * high as the page gives them (the page has a fixed height, at least
 * `minimumHeight` of the page, so a small window scrolls the page). Every
 * column has lowest sizes: the papers never get smaller than a usable size,
 * and a narrow window scrolls the page sideways. Left from top to bottom: „Hinzufügen“ (the building blocks,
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
				gridTemplateColumns: preview
					? `minmax(${leftWidth.min}px, ${leftWidth.max}px) minmax(${middleMinWidth}px, 1fr)`
					: `minmax(${leftWidth.min}px, ${leftWidth.max}px) minmax(${middleMinWidth}px, 1fr) minmax(${rightWidth.min}px, ${rightWidth.max}px)`,
				minWidth: preview ? leftWidth.min + middleMinWidth + gap : leftWidth.min + middleMinWidth + rightWidth.min + 2 * gap,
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
				<EditorPanel minHeight={middleMinHeight}>{preview ? <PreviewPanel inputs={previewInputs} /> : <FormEditorPanel />}</EditorPanel>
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
