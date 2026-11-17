import { Box, Button, FormControlLabel, Stack, Switch, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { BoolPresetSetting } from "./BoolPresetSetting";
import { ChildLabelSetting } from "./ChildLabelSetting";
import { EnumOptionsSetting } from "./EnumOptionsSetting";
import { HintTooltip } from "../editor/HintTooltip";
import { LabelTextField } from "../editor/LabelTextField";
import { MaxDateSetting } from "./MaxDateSetting";
import { isOptionOn } from "../model/fieldInfo";
import { findField } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * The settings of one field of the draft (spec STORY-017, section 8): label,
 * required, and what the type of the field offers. A box of its own: it takes
 * only the id of the field and knows nothing of where it hangs, so that it can
 * move from beside the list to below a row. `onRemoved` is called after the
 * field was removed.
 */
export function FieldSettings({ fieldId, onRemoved }: { fieldId: string; onRemoved?: () => void }) {
	const { t } = useTranslation("process-builder");
	const { template, actions, problems } = useTemplateDraft();
	const field = findField(template, fieldId);
	if (!field) return null;

	const type = field.field_type;
	const sw = (testId: string, label: string, option: Parameters<typeof isOptionOn>[1], hint: string) => (
		<HintTooltip title={hint} placement="left">
			<FormControlLabel
				label={label}
				control={<Switch checked={isOptionOn(field, option)} onChange={(event) => actions.setFieldOption(fieldId, option, event.target.checked)} slotProps={{ input: { "data-testid": testId } as object }} />}
			/>
		</HintTooltip>
	);

	return (
		<Box data-testid={processBuilderTestIds.fieldSettings} data-field-id={fieldId}>
			<Stack spacing={2}>
				<Typography variant="body2" color="text.secondary" data-testid={processBuilderTestIds.fieldTypeInfo}>
					{t(`fieldType.${type}`)}
				</Typography>
				<LabelTextField
					label={t("field.label")}
					value={field.field_label}
					onChange={(value) => actions.setFieldLabel(fieldId, value)}
					problem={problems.find((problem) => problem.id === fieldId)?.reason}
					testId={processBuilderTestIds.fieldLabelField}
				/>
				{sw(processBuilderTestIds.requiredSwitch, t("field.required"), "required_field", t("field.requiredHint"))}
				{type !== "form" && sw(processBuilderTestIds.uniqueSwitch, t("field.unique"), "unique_fieldvalue", t("field.uniqueHint"))}
				{type === "bool" && <BoolPresetSetting fieldId={fieldId} />}
				{type === "enum" && <EnumOptionsSetting fieldId={fieldId} />}
				{(type === "date" || type === "datetime") && <MaxDateSetting fieldId={fieldId} />}
				{type === "form" && (
					<>
						{sw(processBuilderTestIds.singleEntrySwitch, t("field.singleEntry"), "single_child_formvalue", t("field.singleEntryHint"))}
						<ChildLabelSetting fieldId={fieldId} />
					</>
				)}
				<Box>
					<Button
						color="error"
						variant="outlined"
						onClick={() => {
							actions.removeField(fieldId);
							onRemoved?.();
						}}
						data-testid={processBuilderTestIds.removeFieldButton}
					>
						{t("field.remove")}
					</Button>
				</Box>
			</Stack>
		</Box>
	);
}
