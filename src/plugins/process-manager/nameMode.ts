import { createContext, useState } from "react";

/** How the full text of a row shows when the tree cuts it off: in a tooltip, or over the rows beside it. */
export type NameMode = "tooltip" | "expand";
export const nameModes: readonly NameMode[] = ["tooltip", "expand"];

export const NameModeContext = createContext<NameMode>("tooltip");

const storageKey = "process-manager.nameMode";

function storedMode(): NameMode {
	try {
		const value = window.localStorage.getItem(storageKey);
		return nameModes.find((mode) => mode === value) ?? "tooltip";
	} catch {
		return "tooltip";
	}
}

/** The chosen name mode; the choice is kept in this browser, and the page works without it. */
export function useNameMode(): [NameMode, (mode: NameMode) => void] {
	const [mode, setMode] = useState<NameMode>(storedMode);
	const choose = (next: NameMode) => {
		setMode(next);
		try {
			window.localStorage.setItem(storageKey, next);
		} catch {
			// the choice then lasts until the page is closed
		}
	};
	return [mode, choose];
}
