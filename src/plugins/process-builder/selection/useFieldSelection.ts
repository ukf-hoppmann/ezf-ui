import { createContext, useContext } from "react";

export interface FieldSelection {
	/** The chosen field of the shown form, if it is still an active field of it. */
	selectedId: string | undefined;
	/** Chooses a field of the shown form; `undefined` ends the choice. */
	select(fieldId: string | undefined): void;
}

export const FieldSelectionContext = createContext<FieldSelection | undefined>(undefined);

/** The chosen field of the shown form and how to change it; needs `FieldSelectionProvider`. */
export function useFieldSelection(): FieldSelection {
	const value = useContext(FieldSelectionContext);
	if (!value) throw new Error("useFieldSelection needs FieldSelectionProvider");
	return value;
}
