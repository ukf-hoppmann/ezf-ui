import {
	closestCenter,
	DndContext,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
	type CollisionDetection,
	type DragEndEvent,
	type DroppableContainer,
	type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useTemplateDraft } from "../useTemplateDraft";
import { applyDrop } from "./applyDrop";
import { isDragData, sameList } from "./dragData";

/** Whether the droppable belongs to the list of the dragged element: only those count for the target. */
const inListOf = (moved: unknown) => (container: DroppableContainer) => {
	const data = container.data.current;
	return isDragData(moved) && isDragData(data) && sameList(moved, data);
};

const sameListCollision: CollisionDetection = (args) => closestCenter({ ...args, droppableContainers: args.droppableContainers.filter(inListOf(args.active.data.current)) });

/** The keyboard moves to the neighbour in the list of the dragged element, never into another list (the tree beside the fields, say). */
const sameListKeyboard: KeyboardCoordinateGetter = (event, args) => {
	const droppableContainers = args.context.droppableContainers;
	const inList = inListOf(args.context.active?.data.current);
	const filtered = { get: (id: Parameters<typeof droppableContainers.get>[0]) => droppableContainers.get(id), getEnabled: () => droppableContainers.getEnabled().filter(inList) };
	return sortableKeyboardCoordinates(event, { ...args, context: { ...args.context, droppableContainers: filtered as unknown as typeof droppableContainers } });
};

/**
 * The one drag-and-drop system of the editor (spec STORY-018, section 2): it
 * surrounds the tree and the editor, so that everything the user can drag lives
 * in one context. A drop only hands the two elements to `applyDrop`, which calls
 * the model; there is no logic of its own here. Dragging starts at a handle
 * only, after a short distance; with the keyboard, Enter picks up, the arrow
 * keys move, Enter drops, and Escape cancels.
 */
export function BuilderDnd({ children }: { children: ReactNode }) {
	const { t } = useTranslation("process-builder");
	const { update } = useTemplateDraft();
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
		useSensor(KeyboardSensor, {
			coordinateGetter: sameListKeyboard,
		}),
	);

	const handleDragEnd = ({ active, over }: DragEndEvent) => {
		const moved = active.data.current;
		const target = over?.data.current;
		if (!isDragData(moved) || !isDragData(target)) return;
		update((template) => applyDrop(template, moved, target).template);
	};

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={sameListCollision}
			onDragEnd={handleDragEnd}
			accessibility={{
				screenReaderInstructions: { draggable: t("drag.instructions") },
				announcements: {
					onDragStart: () => t("drag.start"),
					onDragOver: () => t("drag.over"),
					onDragEnd: () => t("drag.end"),
					onDragCancel: () => t("drag.cancel"),
				},
			}}
		>
			{children}
		</DndContext>
	);
}
