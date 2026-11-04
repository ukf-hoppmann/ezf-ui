import AddIcon from "@mui/icons-material/Add";
import { Button, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { EditorPanel } from "./EditorPanel";
import { FormTree } from "./FormTree";
import { newForm } from "./model/createTemplate";
import { processBuilderTestIds } from "./testIds";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/** „Aufbau“, the left column: „Formular hinzufügen“ and the tree of the forms. */
export function StructurePanel() {
	const { t } = useTranslation("process-builder");
	const { actions } = useTemplateDraft();
	const { select } = useFormSelection();
	const handleAddForm = () => {
		const form = newForm();
		actions.addMainForm(form);
		select(form.form_id);
	};
	return (
		<EditorPanel title={t("panel.structure")} testId={processBuilderTestIds.structurePanel}>
			<Stack spacing={1}>
				<Button variant="outlined" startIcon={<AddIcon />} onClick={handleAddForm} data-testid={processBuilderTestIds.addFormButton}>
					{t("form.add")}
				</Button>
				<FormTree />
			</Stack>
		</EditorPanel>
	);
}
