import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useDropListener } from "../dnd/dropEvents";
import { activeFields, findForm } from "../model/query";
import { FieldSelectionContext } from "./useFieldSelection";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * Holds the chosen field for the whole page: the list in the middle and the
 * properties on the right use the same choice (`useFieldSelection`). It is a
 * matter of the view only, so it is kept here and not in the address: it makes
 * no history entry and never asks about unsaved changes. The choice belongs to
 * one form; it ends when another form is shown or the field is no longer
 * active. A field type dropped into the shown form is chosen at once (needs the
 * `BuilderDnd` above).
 */
export function FieldSelectionProvider({ children }: { children: ReactNode }) {
	const { template } = useTemplateDraft();
	const { selectedId: formId } = useFormSelection();
	const [choice, setChoice] = useState<{ formId: string; fieldId: string } | undefined>(undefined);

	// Another form is shown: the choice ends for good (it does not return with the first form).
	if (choice !== undefined && choice.formId !== formId) setChoice(undefined);

	const form = formId === undefined ? undefined : findForm(template, formId);
	const stillThere = choice !== undefined && choice.formId === formId && form !== undefined && activeFields(form).some((field) => field.field_id === choice.fieldId);
	const selectedId = stillThere ? choice.fieldId : undefined;

	const select = useCallback((fieldId: string | undefined) => setChoice(fieldId === undefined || formId === undefined ? undefined : { formId, fieldId }), [formId]);

	useDropListener((result) => {
		if (result.addedFieldId !== undefined && formId !== undefined && result.addedToFormId === formId) setChoice({ formId, fieldId: result.addedFieldId });
	});

	const value = useMemo(() => ({ selectedId, select }), [selectedId, select]);
	return <FieldSelectionContext.Provider value={value}>{children}</FieldSelectionContext.Provider>;
}
