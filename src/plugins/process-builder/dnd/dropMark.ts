import { useDndContext } from "@dnd-kit/core";
import { createContext, useContext } from "react";
import { useTemplateDraft } from "../templates/useTemplateDraft";
import { canDrop, isDragData, type DragData } from "./dragData";

/** The form of the tree that was the target of the last drop; it is shown for a moment (set by `BuilderDnd`). */
export const DropFlashContext = createContext<string | undefined>(undefined);

/** How long the target of a drop stays marked after it. */
export const dropFlashMs = 1500;

/** How a form of the tree is marked: `over` while a field, a subform, or a new field is dragged over it and may be dropped there, `dropped` for a moment after it was. */
export type DropMark = "over" | "dropped";

/** The mark of a form of the tree; `isOver` is the state of its droppable. Only a drag that moves something into a form marks it (sorting main forms does not). */
export function useDropMark(
	formId: string,
	isOver: boolean,
): DropMark | undefined {
	const { active } = useDndContext();
	const flashed = useContext(DropFlashContext);
	const moved = active?.data.current;
	const moving =
		isDragData(moved) &&
		(moved.kind === "field" ||
			moved.kind === "subform" ||
			moved.kind === "newField");
	if (isOver && moving) return "over";
	return flashed === formId ? "dropped" : undefined;
}

/**
 * Whether the element shows where the dragged one would be put: a new field from the palette in front of the row (or at the end),
 * a main form that would become a subform field there. Only a place that accepts the drop is marked (`canDrop`), not one that only shows a hint.
 */
export function useInsertMark(isOver: boolean, target: DragData): boolean {
	const { active } = useDndContext();
	const { template } = useTemplateDraft();
	const moved = active?.data.current;
	if (!isOver || !isDragData(moved)) return false;
	return (
		moved.kind === "newField" ||
		(moved.kind === "form" &&
			(target.kind === "field" || target.kind === "fieldList") &&
			canDrop(template, moved, target))
	);
}

/** Whether the line of the main forms with this index is the place the dragged element would be dropped on (not one that only shows a hint). */
export function useLineMark(index: number): boolean {
	const { active, over } = useDndContext();
	const { template } = useTemplateDraft();
	const moved = active?.data.current;
	const target = over?.data.current;
	return (
		isDragData(moved) &&
		isDragData(target) &&
		target.kind === "formGap" &&
		target.index === index &&
		canDrop(template, moved, target)
	);
}
