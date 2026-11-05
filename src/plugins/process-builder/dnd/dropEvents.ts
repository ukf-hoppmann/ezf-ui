import { createContext, useContext, useEffect, useRef } from "react";
import type { DropResult } from "./applyDrop";
import type { DragData } from "./dragData";

export type DropListener = (result: DropResult) => void;

/**
 * Lets a component hear of a drop that changed the template (`BuilderDnd` tells
 * it), and drop something itself without dragging: `drop` does what the end of
 * a drag does (change the template, mark the form, tell the listeners), so a
 * menu that offers the same places as a drag ends in the same code.
 */
export const DropEventsContext = createContext<{ subscribe(listener: DropListener): () => void; drop(moved: DragData, target: DragData): void } | undefined>(undefined);

/** Drops `moved` on `target` as if it had been dragged there (see `DropEventsContext`); does nothing outside a `BuilderDnd`. */
export function useDrop(): (moved: DragData, target: DragData) => void {
	const events = useContext(DropEventsContext);
	return (moved, target) => events?.drop(moved, target);
}

/** Calls `listener` after each drop that changed the template, for as long as the component lives. */
export function useDropListener(listener: DropListener) {
	const events = useContext(DropEventsContext);
	const latest = useRef(listener);
	useEffect(() => {
		latest.current = listener;
	}, [listener]);
	useEffect(() => events?.subscribe((result) => latest.current(result)), [events]);
}
