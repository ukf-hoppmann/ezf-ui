import { useCallback, useState } from "react";
import type { Form } from "../../process-manager";
import type { TemplateForm } from "../model/types";

interface Entry {
	/** The form of the draft the inputs were made on. */
	draft: TemplateForm;
	form: Form;
}

interface State {
	forms: Readonly<Record<string, Entry>>;
	checked: boolean;
}

const empty: State = { forms: {}, checked: false };

export interface PreviewInputs {
	/** The form to show: with the test inputs of the user, or `source` while there are none for the current state of `draft`. */
	formOf(draft: TemplateForm, source: Form): Form;
	/** Takes the form with the user's inputs as the one to show for `draft`. */
	setForm(draft: TemplateForm, form: Form): void;
	/** Whether the user chose „Prüfen“; then every field shows its error. */
	checked: boolean;
	check(): void;
	/** Drops all inputs and the check. */
	reset(): void;
}

/**
 * The test inputs of the preview (spec STORY-019, section 2), by form. They
 * live on the page, not in the preview, so they stay while another form is
 * chosen; the page drops them when the user goes back to editing. They are
 * never part of the draft. The inputs of a form end when its draft changes.
 */
export function usePreviewInputs(): PreviewInputs {
	const [state, setState] = useState<State>(empty);
	const formOf = useCallback((draft: TemplateForm, source: Form) => {
		const entry = state.forms[draft.form_id];
		return entry && entry.draft === draft ? entry.form : source;
	}, [state.forms]);
	const setForm = useCallback((draft: TemplateForm, form: Form) => setState((current) => ({ ...current, forms: { ...current.forms, [draft.form_id]: { draft, form } } })), []);
	const check = useCallback(() => setState((current) => (current.checked ? current : { ...current, checked: true })), []);
	const reset = useCallback(() => setState(empty), []);
	return { formOf, setForm, checked: state.checked, check, reset };
}
