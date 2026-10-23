import type { Form } from "./types";

/** What the controls that show and hide the forms of the overview get; both variants take the same. */
export interface FormVisibilityProps {
	/** The active main forms of the template. */
	forms: readonly Form[];
	/** The forms whose columns are hidden. */
	hiddenFormIds: ReadonlySet<string>;
	/** Shows a hidden form and hides a shown one. */
	onToggle(formId: string): void;
	/** Shows every form again. */
	onShowAll(): void;
}

/** The text of a form for people: its label, else its name, else its id. */
export const formLabel = (form: Form): string => form.form_label ?? form.form_name ?? form.form_id;
