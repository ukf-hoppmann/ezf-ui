import { createContext, useContext } from "react";
import * as edit from "../model/edit";
import type { Template } from "../model/types";
import type { TemplateProblem } from "../model/validate";

/** A function of the model that changes a template, as an action on the draft: without the template argument. */
type Action<F> = F extends (template: Template, ...args: infer Args) => Template ? (...args: Args) => void : never;

/** All changes of the model (`model/edit.ts`) as actions on the draft, by the same names. */
export type TemplateActions = { [Name in keyof typeof edit]: Action<(typeof edit)[Name]> };

export interface TemplateDraft {
	/** The template as the user edits it. */
	template: Template;
	/** Whether the draft differs from the state that was loaded or saved last. */
	dirty: boolean;
	actions: TemplateActions;
	/** Replaces the template by the result of a function on the current one (like the actions, chained; used by the drop of a drag). */
	update(change: (template: Template) => Template): void;
	/** Takes `saved` (what was sent) as the saved state: after a save. Hides the problems. Edits made while the request ran stay unsaved changes. */
	markSaved(saved: Template): void;
	/** The problems of the draft, by element id; empty until `showProblems` was called, then current while the user edits. */
	problems: readonly TemplateProblem[];
	/** Starts to show the problems (after a save that was refused); they follow the edits until `markSaved`. */
	showProblems(): void;
	/** The problems of the draft right now, whether shown or not: whether it may be saved. */
	validate(): TemplateProblem[];
}

export const TemplateDraftContext = createContext<TemplateDraft | undefined>(undefined);

/** The draft of the page (spec STORY-017, section 6). Throws outside a `TemplateDraftProvider`. */
export function useTemplateDraft(): TemplateDraft {
	const draft = useContext(TemplateDraftContext);
	if (!draft) throw new Error("useTemplateDraft must be used inside a TemplateDraftProvider");
	return draft;
}
