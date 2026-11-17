import { Box, Button, Stack, Typography } from "@mui/material";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { FormView, SubformOpenProvider, validateForm, type FormField } from "../../process-manager";
import { HintTooltip } from "../editor/HintTooltip";
import { previewForm } from "../model/previewForm";
import { findField, findForm } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import type { PreviewInputs } from "./usePreviewInputs";
import { useFormSelection } from "../selection/useFormSelection";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * The preview of the selected form, right of the tree: the form as the entry of
 * a process shows it, filled from the draft, with the rules of the entry. The
 * user may type test inputs (kept in `inputs`); they change neither the draft
 * nor the backend. „Prüfen“ shows the errors of all fields and says how many
 * the form has; nothing is sent.
 */
export function PreviewPanel({ inputs }: { inputs: PreviewInputs }) {
	const { t } = useTranslation("process-builder");
	const { template } = useTemplateDraft();
	const { selectedId, select } = useFormSelection();
	const draftForm = selectedId === undefined ? undefined : findForm(template, selectedId);
	const source = useMemo(() => (draftForm ? previewForm(draftForm) : undefined), [draftForm]);

	if (!draftForm || !source) {
		return (
			<Typography color="text.secondary" data-testid={processBuilderTestIds.noFormNotice}>
				{t("form.none")}
			</Typography>
		);
	}
	const form = inputs.formOf(draftForm, source);
	// A subform field leads to the subform of the draft; a field that was just added has no `child_form_id` yet, so the draft is asked.
	const subformOpen = {
		label: t("preview.openSubform"),
		open: (field: FormField) => {
			const subform = findField(template, field.field_id)?.child_forms[0];
			if (subform) select(subform.form_id);
		},
	};
	const errorCount = inputs.checked ? Object.keys(validateForm(form).errors).length : 0;
	return (
		<Box data-testid={processBuilderTestIds.previewPanel} data-form-id={source.form_id}>
			<Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2 }}>
				<HintTooltip title={t("preview.checkHint")}>
					<Button variant="outlined" aria-label={t("preview.check")} onClick={inputs.check} data-testid={processBuilderTestIds.checkButton}>
						{t("preview.check")}
					</Button>
				</HintTooltip>
				{inputs.checked && (
					<Typography color={errorCount === 0 ? "success.main" : "error"} role="status" data-testid={processBuilderTestIds.checkResult}>
						{errorCount === 0 ? t("preview.allValid") : t("preview.errors", { count: errorCount })}
					</Typography>
				)}
			</Stack>
			<SubformOpenProvider value={subformOpen}>
				<FormView key={source.form_id} form={form} setForm={(next) => inputs.setForm(draftForm, next)} showAllErrors={inputs.checked} />
			</SubformOpenProvider>
		</Box>
	);
}
