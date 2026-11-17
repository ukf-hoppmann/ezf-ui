import { useTranslation } from "react-i18next";
import { EditableTitle } from "./EditableTitle";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/** The title (editable in place) of a main form of the draft; nothing for an id that is no main form. */
export function FormLabelField({ formId }: { formId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions, problems } = useTemplateDraft();
	const form = template.forms.find((candidate) => candidate.form_id === formId);
	if (!form) return null;
	return (
		<EditableTitle
			label={t("form.label")}
			value={form.form_label}
			onChange={(value) => actions.renameMainForm(formId, value)}
			problem={problems.find((problem) => problem.id === formId)?.reason}
			testId={processBuilderTestIds.formLabelField}
		/>
	);
}
