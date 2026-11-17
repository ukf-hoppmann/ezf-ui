import { createContext, useContext } from "react";
import type { FormField } from "../types";

/**
 * Another way for a subform field to be used: instead of the entries of a
 * process (number, „Neuer Eintrag“) it shows only its label and one button
 * with this text, which calls `open`. For a place that shows a form without a
 * process, e.g. the preview of the process builder.
 */
export interface SubformOpen {
	label: string;
	open(field: FormField): void;
}

const SubformOpenContext = createContext<SubformOpen | undefined>(undefined);
export const SubformOpenProvider = SubformOpenContext.Provider;
export const useSubformOpen = (): SubformOpen | undefined => useContext(SubformOpenContext);
