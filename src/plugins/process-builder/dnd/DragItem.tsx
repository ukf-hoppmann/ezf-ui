import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { IconButton } from "@mui/material";
import type { CSSProperties, ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";
import { processBuilderTestIds } from "../testIds";
import type { DragData } from "./dragData";

export interface DragParts {
	/** The handle that drags the element. */
	handle: ReactNode;
	ref: Ref<HTMLElement>;
	style: CSSProperties;
}

/**
 * An element that is dragged by a handle without being sorted: the subform node
 * of the tree, which moves its field into another form (spec STORY-018, section
 * 4). The id is the id of the form in the template, `data` says what it is.
 */
export function DragItem({ id, data, children }: { id: string; data: DragData; children(parts: DragParts): ReactNode }) {
	const { t } = useTranslation("process-builder");
	const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({ id, data });
	const handle = (
		<IconButton
			size="small"
			ref={setActivatorNodeRef}
			aria-label={t("drag.moveHandle")}
			title={t("drag.moveHandle")}
			data-testid={processBuilderTestIds.dragHandle(id)}
			sx={{ cursor: "grab", touchAction: "none", flexShrink: 0 }}
			{...attributes}
			{...listeners}
			// The keys of a drag belong to the drag: they must not reach the tree item around the handle (Enter would choose it).
			onKeyDown={(event) => {
				listeners?.onKeyDown?.(event);
				event.stopPropagation();
			}}
			onClick={(event) => event.stopPropagation()}
		>
			<DragIndicatorIcon fontSize="small" />
		</IconButton>
	);
	return children({
		handle,
		ref: setNodeRef,
		style: { transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.6 : undefined, position: "relative", zIndex: isDragging ? 1 : undefined },
	});
}
