import { useDndContext } from "@dnd-kit/core";
import { createContext, useContext } from "react";
import { isDragData } from "./dragData";

/** The form of the tree that was the target of the last drop; it is shown for a moment (set by `BuilderDnd`). */
export const DropFlashContext = createContext<string | undefined>(undefined);

/** How long the target of a drop stays marked after it. */
export const dropFlashMs = 1500;

/** How a form of the tree is marked: `over` while a field, a subform, or a new field is dragged over it and may be dropped there, `dropped` for a moment after it was. */
export type DropMark = "over" | "dropped";

/** The mark of a form of the tree; `isOver` is the state of its droppable. Only a drag that moves something into a form marks it (sorting main forms does not). */
export function useDropMark(formId: string, isOver: boolean): DropMark | undefined {
	const { active } = useDndContext();
	const flashed = useContext(DropFlashContext);
	const moved = active?.data.current;
	const moving = isDragData(moved) && (moved.kind === "field" || moved.kind === "subform" || moved.kind === "newField");
	if (isOver && moving) return "over";
	return flashed === formId ? "dropped" : undefined;
}

/** Whether a new field from the palette is dragged over the element: the row shows where it would be put (in front of it). */
export function useInsertMark(isOver: boolean): boolean {
	const { active } = useDndContext();
	const moved = active?.data.current;
	return isOver && isDragData(moved) && moved.kind === "newField";
}
