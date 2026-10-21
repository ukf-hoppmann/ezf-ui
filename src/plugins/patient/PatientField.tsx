import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLazySearchPatientsQuery } from "./api";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientActions } from "./usePatientActions";

/** How long the typing has to rest before the backend is asked. */
const searchDelayMs = 300;

/** The result of the search for one text; it counts only while that text is still typed. */
type SearchResult = { text: string; failed: boolean; patients: Patient[] };

const label = (patient: Patient) => `${patient.first_name} ${patient.last_name} (${patient.primary_hospital_id})`;

export type PatientFieldProps = {
	/** Only shows the current patient: the field cannot be focused, is greyed out, and does not search. */
	disabled?: boolean;
};

/**
 * One field for a header that shows the current patient and searches for
 * another. Without typing it always shows the current patient (name and PIZ;
 * empty while none is selected; in words while the patient is loading, was not
 * found, or could not be loaded), so it follows a change of the patient
 * anywhere else. Typing replaces that text by the search text: the field finds
 * patients by a part of the PIZ, the first name, or the last name and lists
 * them. Choosing one selects that patient (through the actions, so the address
 * carries the PIZ); leaving the field without a choice shows the current
 * patient again. The backend is asked once the typing rests, and never for
 * empty text. With `disabled` the field only shows the patient.
 */
export function PatientField({ disabled = false }: PatientFieldProps) {
	const { t } = useTranslation("patient");
	const current = useCurrentPatient();
	const { selectPatient } = usePatientActions();
	const [search] = useLazySearchPatientsQuery();
	const [typed, setTyped] = useState<string>();
	const [open, setOpen] = useState(false);
	const [result, setResult] = useState<SearchResult>();
	const text = typed?.trim() ?? "";

	useEffect(() => {
		if (!text) return;
		let active = true;
		const timer = setTimeout(() => {
			search(text, true)
				.unwrap()
				.then(
					(patients) => active && setResult({ text, failed: false, patients }),
					() => active && setResult({ text, failed: true, patients: [] }),
				);
		}, searchDelayMs);
		return () => {
			active = false;
			clearTimeout(timer);
		};
	}, [text, search]);

	const shown = (() => {
		switch (current.status) {
			case "none":
				return "";
			case "found":
				return label(current.patient);
			default:
				return t(`currentPatient.${current.status}`);
		}
	})();

	const answered = text !== "" && result?.text === text ? result : undefined;
	const noOptionsText = !answered ? t("search.searching") : answered.failed ? t("search.failed") : t("search.noOptions");

	return (
		<Autocomplete<Patient>
			fullWidth
			size="small"
			disabled={disabled}
			value={null}
			inputValue={typed ?? shown}
			onInputChange={(_event, value, reason) => setTyped(reason === "input" ? value : undefined)}
			onBlur={() => setTyped(undefined)}
			open={open && text !== ""}
			onOpen={() => setOpen(true)}
			onClose={() => setOpen(false)}
			options={answered?.patients ?? []}
			filterOptions={(options) => options}
			getOptionLabel={label}
			getOptionKey={(patient) => patient.primary_hospital_id}
			isOptionEqualToValue={(option, value) => option.primary_hospital_id === value.primary_hospital_id}
			noOptionsText={noOptionsText}
			onChange={(_event, patient) => patient && selectPatient(patient.primary_hospital_id)}
			renderOption={({ key, ...props }, patient) => (
				<li key={key} {...props} data-testid={patientTestIds.patientFieldOption(patient.primary_hospital_id)}>
					{label(patient)}
				</li>
			)}
			renderInput={({ slotProps, ...params }) => (
				<TextField
					{...params}
					variant="standard"
					label={t("currentPatient.label")}
					slotProps={{ ...slotProps, htmlInput: { ...slotProps?.htmlInput, "data-testid": patientTestIds.patientField } }}
				/>
			)}
		/>
	);
}
