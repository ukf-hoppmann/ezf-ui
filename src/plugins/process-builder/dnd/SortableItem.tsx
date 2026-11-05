import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IconButton } from "@mui/material";
import type { CSSProperties, ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";
import { processBuilderTestIds } from "../testIds";
import type { DragData } from "./dragData";
import { useInsertMark } from "./dropMark";

// `disabled: true` of `useSortable` only stops the dragging; a disabled element must not be a target either.

/** What a sortable element needs to attach: the style and ref of its root, and the handle that drags it. */
export interface SortableParts {
	/** The handle: a button that takes the pointer and the keyboard. Put it into the row. */
	handle: ReactNode;
	ref: Ref<HTMLDivElement>;
	style: CSSProperties;
	dragging: boolean;
	/** Whether a new field from the palette is dragged over the element: it would be put in front of it. */
	insertMark: boolean;
}

/**
 * Makes an element sortable inside a `SortableContext` of `BuilderDnd`: the
 * element moves as a whole while it is dragged, but only the handle starts the
 * drag, so that clicking and typing in the row keep working. The id is the id
 * of the element in the template, `data` says what it is.
 */
export function SortableItem({ id, data, disabled = false, children }: { id: string; data: DragData; disabled?: boolean; children(parts: SortableParts): ReactNode }) {
	const { t } = useTranslation("process-builder");
	const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver } = useSortable({
		id,
		data,
		disabled: disabled ? { draggable: true, droppable: true } : false,
	});
	const insertMark = useInsertMark(isOver, data);
	const handle = disabled ? null : (
		<IconButton
			size="small"
			ref={setActivatorNodeRef}
			aria-label={t("drag.handle")}
			title={t("drag.handle")}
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
		style: {
			transform: CSS.Translate.toString(transform),
			transition,
			opacity: isDragging ? 0.6 : undefined,
			position: "relative",
			zIndex: isDragging ? 1 : undefined,
		},
		dragging: isDragging,
		insertMark,
	});
}
