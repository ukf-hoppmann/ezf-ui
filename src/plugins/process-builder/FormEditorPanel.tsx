import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { Box, IconButton, Menu, MenuItem, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FieldsEditor } from "./FieldsEditor";
import { FormLabelField } from "./FormLabelField";
import { processBuilderTestIds } from "./testIds";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/**
 * The editor of the selected form, right of the tree. For a main form: its
 * label as the title and the menu ⋯ with „Formular entfernen“ (also the last
 * one: a template without forms is allowed). A subform
 * has no label of its own, it is labelled like its field. Below: the fields
 * of the form (`FieldsEditor`).
 */
export function FormEditorPanel() {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const { selectedId } = useFormSelection();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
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
					<IconButton size="small" aria-label={t("form.menu")} aria-haspopup="menu" onClick={(event) => setMenuAnchor(event.currentTarget)} data-testid={processBuilderTestIds.formMenuButton}>
						<MoreHorizIcon />
					</IconButton>
					<Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={() => setMenuAnchor(null)}>
						<MenuItem
							onClick={() => {
								setMenuAnchor(null);
								actions.removeForm(selectedId);
							}}
							data-testid={processBuilderTestIds.removeFormButton}
						>
							{t("form.remove")}
						</MenuItem>
					</Menu>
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
