import { Stack } from "@mui/material";
import { FieldList } from "./FieldList";
import { activeFields, findForm } from "./model/query";
import { useFieldSelection } from "./useFieldSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/**
 * The fields of one form: the list (`FieldList`). New fields come from the
 * paper „Hinzufügen“ (`AddPanel`) by click or by drag. The chosen field is the
 * one of the page (`useFieldSelection`); its settings stand in the properties
 * on the right (`PropertiesPanel`).
 */
export function FieldsEditor({ formId }: { formId: string }) {
	const { template, problems } = useTemplateDraft();
	const { selectedId, select } = useFieldSelection();

	const form = findForm(template, formId);
	if (!form) return null;
	const fields = activeFields(form);
	const marked = new Set(problems.filter((problem) => problem.element === "field").map((problem) => problem.id));

	return (
		<Stack spacing={1} sx={{ mt: 2 }}>
			<FieldList formId={formId} fields={fields} selectedId={selectedId} marked={marked} onSelect={select} />
		</Stack>
	);
}
