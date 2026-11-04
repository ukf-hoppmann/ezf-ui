import { Box, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormView, type Form } from "../process-manager";
import { findForm } from "./model/query";
import { previewForm } from "./model/previewForm";
import { processBuilderTestIds } from "./testIds";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/** The form of the draft with the test inputs of the user; a different form or a changed draft starts empty again. */
function PreviewForm({ source }: { source: Form }) {
	const [entered, setEntered] = useState<{ source: Form; form: Form }>({ source, form: source });
	const form = entered.source === source ? entered.form : source;
	return <FormView form={form} setForm={(next) => setEntered({ source, form: next })} />;
}

/**
 * The preview of the selected form, right of the tree: the form as the entry of
 * a process shows it, filled from the draft, with the rules of the entry. The
 * user may type test inputs; they change neither the draft nor the backend.
 */
export function PreviewPanel() {
	const { t } = useTranslation("process-builder");
	const { template } = useTemplateDraft();
	const { selectedId } = useFormSelection();
	const draftForm = selectedId === undefined ? undefined : findForm(template, selectedId);
	const source = useMemo(() => (draftForm ? previewForm(draftForm) : undefined), [draftForm]);

	if (!source) {
		return (
			<Typography color="text.secondary" data-testid={processBuilderTestIds.noFormNotice}>
				{t("form.none")}
			</Typography>
		);
	}
	return (
		<Box data-testid={processBuilderTestIds.previewPanel} data-form-id={source.form_id}>
			<PreviewForm key={source.form_id} source={source} />
		</Box>
	);
}
