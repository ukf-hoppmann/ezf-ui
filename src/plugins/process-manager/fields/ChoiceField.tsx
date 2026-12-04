import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { enumChoices, parseInput } from "./fieldInput";
import type { FieldComponentProps } from "./fieldRegister";
import { useFieldFrame } from "./useFieldFrame";

/**
 * The field for a choice among a few values: an `enum` field (the active
 * options by position, the value is the option id) and a yes/no field. Both are
 * native selects with "no selection" on top, like the sex in the master data
 * form. This is the only place that decides how a choice looks, so another
 * kind of select (e.g. the MUI menu) changes only this file.
 */
export function ChoiceField({ field, error, onChange, onFocus, onBlur, readOnly }: FieldComponentProps) {
	const { t } = useTranslation("process-manager");
	const frame = useFieldFrame(field, error, readOnly);
	const choices =
		field.field_type === "bool"
			? [
					{ value: "true", label: t("form.yes") },
					{ value: "false", label: t("form.no") },
				]
			: enumChoices(field).map((choice) => ({ value: choice.id, label: choice.option }));
	return (
		<TextField
			{...frame}
			select
			value={field.field_value === null ? "" : String(field.field_value)}
			onFocus={onFocus}
			onBlur={onBlur}
			onChange={(event) => {
				const value = parseInput(field.field_type, event.target.value);
				if (value !== undefined) onChange(value);
			}}
			slotProps={{ ...frame.slotProps, select: { native: true } }}
		>
			<option value="">{t("form.noSelection")}</option>
			{choices.map((choice) => (
				<option key={choice.value} value={choice.value}>
					{choice.label}
				</option>
			))}
		</TextField>
	);
}
