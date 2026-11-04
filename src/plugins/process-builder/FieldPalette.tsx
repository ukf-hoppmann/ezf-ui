import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Box, Chip, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { DragData } from "./dnd/dragData";
import { fieldTypeIcons, fieldTypes } from "./fieldTypes";
import { processBuilderTestIds } from "./testIds";

function PaletteItem({ type }: { type: (typeof fieldTypes)[number] }) {
	const { t } = useTranslation("process-builder");
	const data: DragData = { kind: "newField", fieldType: type };
	const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: `palette.${type}`, data });
	const Icon = fieldTypeIcons[type];
	return (
		<Chip
			ref={setNodeRef}
			icon={<Icon fontSize="small" />}
			label={t(`fieldType.${type}`)}
			variant="outlined"
			size="small"
			data-testid={processBuilderTestIds.paletteItem(type)}
			style={{ transform: CSS.Translate.toString(transform), position: "relative", zIndex: isDragging ? 1 : undefined, opacity: isDragging ? 0.7 : undefined }}
			sx={{ cursor: "grab", touchAction: "none" }}
			{...attributes}
			{...listeners}
		/>
	);
}

/**
 * The palette of the field types: one chip each, to drag into the list of the
 * fields (in front of a row or behind the last one) or onto a form in the tree
 * (spec STORY-018, section 4). It does the same as „+ Feld“ and knows nothing of
 * the draft; the drop is handled by `BuilderDnd`. With the keyboard a chip is
 * focused and picked up with Enter, like a handle.
 */
export function FieldPalette() {
	const { t } = useTranslation("process-builder");
	return (
		<Box data-testid={processBuilderTestIds.palette} role="group" aria-label={t("palette.title")}>
			<Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
				{t("palette.hint")}
			</Typography>
			<Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
				{fieldTypes.map((type) => (
					<PaletteItem key={type} type={type} />
				))}
			</Box>
		</Box>
	);
}
