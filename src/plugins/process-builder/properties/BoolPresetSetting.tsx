import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup } from "@mui/material";
import { useTranslation } from "react-i18next";
import { HintTooltip } from "../editor/HintTooltip";
import { boolPresetOf } from "../model/fieldInfo";
import { findField } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";

const presets = ["none", "yes", "no"] as const;

/** The preset of a bool field: none, yes, or no. */
export function BoolPresetSetting({ fieldId }: { fieldId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const field = findField(template, fieldId);
	if (!field) return null;
	return (
		<FormControl>
			<HintTooltip title={t("field.boolPreset.hint")} placement="left">
				<FormLabel data-testid={processBuilderTestIds.boolPresetLabel}>{t("field.boolPreset.label")}</FormLabel>
			</HintTooltip>
			<RadioGroup row value={boolPresetOf(field)} onChange={(event) => actions.setBoolPreset(fieldId, event.target.value as (typeof presets)[number])}>
				{presets.map((preset) => (
					<FormControlLabel
						key={preset}
						value={preset}
						label={t(`field.boolPreset.${preset}`)}
						control={<Radio slotProps={{ input: { "data-testid": processBuilderTestIds.boolPreset(preset) } as object }} />}
					/>
				))}
			</RadioGroup>
		</FormControl>
	);
}
