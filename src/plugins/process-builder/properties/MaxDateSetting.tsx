import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { findField } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";

type Mode = "none" | "today" | "date";
const modes: Mode[] = ["none", "today", "date"];

const modeOf = (value: string | undefined): Mode => (value === undefined ? "none" : value === "today" ? "today" : "date");

/** The latest allowed date of a date or datetime field: none, today, or a date. */
export function MaxDateSetting({ fieldId }: { fieldId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const field = findField(template, fieldId);
	if (!field) return null;
	const value = field.restriction_dateField_min_date;
	const mode = modeOf(value);

	const choose = (next: Mode) => {
		if (next === "none") actions.setMaxDate(fieldId, undefined);
		else if (next === "today") actions.setMaxDate(fieldId, "today");
		else if (mode !== "date") actions.setMaxDate(fieldId, new Date().toISOString().slice(0, 10));
	};
	return (
		<FormControl>
			<FormLabel>{t("field.maxDate.label")}</FormLabel>
			<RadioGroup row value={mode} onChange={(event) => choose(event.target.value as Mode)}>
				{modes.map((candidate) => (
					<FormControlLabel
						key={candidate}
						value={candidate}
						label={t(`field.maxDate.${candidate}`)}
						control={<Radio slotProps={{ input: { "data-testid": processBuilderTestIds.maxDateMode(candidate) } as object }} />}
					/>
				))}
			</RadioGroup>
			{mode === "date" && (
				<TextField
					type="date"
					size="small"
					value={value ?? ""}
					onChange={(event) => actions.setMaxDate(fieldId, event.target.value === "" ? undefined : event.target.value)}
					slotProps={{ htmlInput: { "data-testid": processBuilderTestIds.maxDateInput } }}
					sx={{ mt: 1, maxWidth: 220 }}
				/>
			)}
		</FormControl>
	);
}
