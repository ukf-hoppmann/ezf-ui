import { Box, Button, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { FieldsEditor } from "./FieldsEditor";
import { FormLabelField } from "./FormLabelField";
import { processBuilderTestIds } from "./testIds";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/**
 * The editor of the selected form, right of the tree. For a main form: its
 * label and the button that removes it (also the last one: a template without
 * forms is allowed). A subform
 * has no label of its own, it is labelled like its field. Below: the fields
 * of the form (`FieldsEditor`).
 */
export function FormEditorPanel() {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const { selectedId } = useFormSelection();
	if (selectedId === undefined) {
		return (
			<Typography color="text.secondary" data-testid={processBuilderTestIds.noFormNotice}>
				{t("form.none")}
			</Typography>
		);
	}

	const isMain = template.forms.some((form) => form.form_id === selectedId);
	return (
		<Box data-testid={processBuilderTestIds.formEditor} data-form-id={selectedId}>
			{isMain ? (
				<Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
					<Box sx={{ flexGrow: 1 }}>
						<FormLabelField formId={selectedId} />
					</Box>
					<Button
						color="error"
						variant="outlined"
						onClick={() => actions.removeForm(selectedId)}
						data-testid={processBuilderTestIds.removeFormButton}
					>
						{t("form.remove")}
					</Button>
				</Stack>
			) : (
				<Typography color="text.secondary" data-testid={processBuilderTestIds.subformHint}>
					{t("form.subformHint")}
				</Typography>
			)}
			<FieldsEditor key={selectedId} formId={selectedId} />
		</Box>
	);
}
