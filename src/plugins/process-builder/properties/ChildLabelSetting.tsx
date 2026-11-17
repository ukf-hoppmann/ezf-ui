import { Box, Checkbox, FormControlLabel, FormGroup, FormLabel, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { childLabelPreview, chosenLabelFields } from "../model/fieldInfo";
import { activeFields } from "../model/query";
import { findField } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * „Label des Eintrags“ of a subform field: which fields of its subform form the
 * label of an entry, with a preview. The order is the order of the fields,
 * joined with ` - `.
 */
export function ChildLabelSetting({ fieldId }: { fieldId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const field = findField(template, fieldId);
	const child = field?.child_forms[0];
	if (!field || !child) return null;
	const fields = activeFields(child);
	const chosen = new Set(chosenLabelFields(field));

	const toggle = (id: string, checked: boolean) => {
		const next = new Set(chosen);
		if (checked) next.add(id);
		else next.delete(id);
		actions.setChildLabelFields(
			fieldId,
			fields.filter((candidate) => next.has(candidate.field_id)).map((candidate) => candidate.field_id),
		);
	};

	return (
		<Box>
			<FormLabel>{t("field.childLabel.label")}</FormLabel>
			{fields.length === 0 ? (
				<Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
					{t("field.childLabel.noFields")}
				</Typography>
			) : (
				<FormGroup>
					{fields.map((candidate) => (
						<FormControlLabel
							key={candidate.field_id}
							label={candidate.field_label.trim() === "" ? t("fields.unnamed") : candidate.field_label}
							control={
								<Checkbox
									checked={chosen.has(candidate.field_id)}
									onChange={(event) => toggle(candidate.field_id, event.target.checked)}
									slotProps={{ input: { "data-testid": processBuilderTestIds.childLabelField(candidate.field_id) } as object }}
								/>
							}
						/>
					))}
				</FormGroup>
			)}
			<Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
				{t("field.childLabel.preview")}: <span data-testid={processBuilderTestIds.childLabelPreview}>{childLabelPreview(field)}</span>
			</Typography>
		</Box>
	);
}
