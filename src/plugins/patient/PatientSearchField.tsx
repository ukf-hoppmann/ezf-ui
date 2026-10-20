import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLazySearchPatientsQuery } from "./api";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";
import { usePatientActions } from "./usePatientActions";

/** How long the typing has to rest before the backend is asked. */
const searchDelayMs = 300;

/** The result of the search for one text; it counts only while that text is still typed. */
type SearchResult = { text: string; failed: boolean; patients: Patient[] };

const label = (patient: Patient) => `${patient.first_name} ${patient.last_name} (${patient.primary_hospital_id})`;

/**
 * Search field for a header: finds patients by a part of the PIZ, the first
 * name, or the last name and lists them. Choosing one selects that patient
 * (through the actions, so the address carries the PIZ); the field is empty
 * again afterwards. The backend is asked once the typing rests, and never for
 * empty text.
 */
export function PatientSearchField() {
	const { t } = useTranslation("patient");
	const { selectPatient } = usePatientActions();
	const [search] = useLazySearchPatientsQuery();
	const [inputValue, setInputValue] = useState("");
	const [open, setOpen] = useState(false);
	const [result, setResult] = useState<SearchResult>();
	const text = inputValue.trim();

	useEffect(() => {
		if (!text) return;
		let current = true;
		const timer = setTimeout(() => {
			search(text, true)
				.unwrap()
				.then(
					(patients) => current && setResult({ text, failed: false, patients }),
					() => current && setResult({ text, failed: true, patients: [] }),
				);
		}, searchDelayMs);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [text, search]);

	const answered = text !== "" && result?.text === text ? result : undefined;
	const noOptionsText = !answered ? t("search.searching") : answered.failed ? t("search.failed") : t("search.noOptions");

	return (
		<Autocomplete<Patient>
			fullWidth
			size="small"
			value={null}
			inputValue={inputValue}
			onInputChange={(_event, value) => setInputValue(value)}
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
				<li key={key} {...props} data-testid={patientTestIds.patientSearchOption(patient.primary_hospital_id)}>
					{label(patient)}
				</li>
			)}
			renderInput={({ slotProps, ...params }) => (
				<TextField
					{...params}
					variant="standard"
					label={t("search.label")}
					slotProps={{ ...slotProps, htmlInput: { ...slotProps?.htmlInput, "data-testid": patientTestIds.patientSearchField } }}
				/>
			)}
		/>
	);
}
