import { Stack } from "@mui/material";
import { FieldList } from "../structure/FieldList";
import { activeFields, findForm } from "../model/query";
import { useFieldSelection } from "../selection/useFieldSelection";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * The fields of one form: the list (`FieldList`). New fields come from the
 * paper „Hinzufügen“ (`AddPanel`) by click or by drag. The chosen field is the
 * one of the page (`useFieldSelection`); its settings stand in the properties
 * on the right (`PropertiesPanel`).
 */
export function FieldsEditor({ formId }: { formId: string }) {
	const { template, actions, problems } = useTemplateDraft();
	const { selectedId, select } = useFieldSelection();

	// A removed field that was chosen ends the choice; the choice of another field stays.
	const remove = (fieldId: string) => {
		actions.removeField(fieldId);
		if (selectedId === fieldId) select(undefined);
	};

	const form = findForm(template, formId);
	if (!form) return null;
	const fields = activeFields(form);
	const marked = new Set(problems.filter((problem) => problem.element === "field").map((problem) => problem.id));

	return (
		<Stack spacing={1} sx={{ mt: 2 }}>
			<FieldList formId={formId} fields={fields} selectedId={selectedId} marked={marked} onSelect={select} onRemove={remove} />
		</Stack>
	);
}
