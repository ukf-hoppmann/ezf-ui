import { createContext, useContext, useEffect, useRef } from "react";
import type { DropResult } from "./applyDrop";

export type DropListener = (result: DropResult) => void;

/** Lets a component hear of a drop that changed the template (`BuilderDnd` tells it). */
export const DropEventsContext = createContext<{ subscribe(listener: DropListener): () => void } | undefined>(undefined);

/** Calls `listener` after each drop that changed the template, for as long as the component lives. */
export function useDropListener(listener: DropListener) {
	const events = useContext(DropEventsContext);
	const latest = useRef(listener);
	useEffect(() => {
		latest.current = listener;
	}, [listener]);
	useEffect(() => events?.subscribe((result) => latest.current(result)), [events]);
}
