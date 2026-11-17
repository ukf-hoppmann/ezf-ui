import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ProblemReason } from "../model/validate";
import { useProcessBuilderSettings } from "../properties/settings";

/**
 * A text input for a name or label of a template. The separator that joins
 * the names cannot be typed in (spec STORY-017, section 5.5); a problem found
 * on saving is shown at the field.
 */
export function LabelTextField({
	label,
	value,
	onChange,
	problem,
	testId,
}: {
	label: string;
	value: string;
	onChange(value: string): void;
	problem?: ProblemReason;
	testId: string;
}) {
	const { t } = useTranslation("process-builder");
	const { nameSeparator } = useProcessBuilderSettings();
	return (
		<TextField
			label={label}
			value={value}
			error={problem !== undefined}
			helperText={problem ? t(`problem.${problem}`, { separator: nameSeparator }) : t("separatorHint", { separator: nameSeparator })}
			onChange={(event) => {
				if (!event.target.value.includes(nameSeparator)) onChange(event.target.value);
			}}
			slotProps={{ htmlInput: { "data-testid": testId } }}
			size="small"
			fullWidth
		/>
	);
}
