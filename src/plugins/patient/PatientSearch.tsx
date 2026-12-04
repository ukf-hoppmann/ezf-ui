import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLazySearchPatientsQuery } from "./api";
import { patientLabel } from "./patientLabel";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";

/** How long the typing has to rest before the backend is asked. */
const searchDelayMs = 300;

/** The result of the search for one text; it counts only while that text is still typed. */
type SearchResult = { text: string; failed: boolean; patients: Patient[] };

export type PatientSearchProps = {
	/** Called with the patient the user chose. The search does nothing else with it. */
	onPick: (patient: Patient) => void;
	/** The label of the field; by default "Patient search" in the language of the app. */
	label?: string;
	/** The field cannot be focused, is greyed out, and does not search. */
	disabled?: boolean;
	/** Test id of the input; the hit for a PIZ has `<testId>-option.<piz>`. Default: `patientTestIds.patientSearch`. */
	testId?: string;
	/** Text the field shows while nothing is typed (and after leaving it); empty by default. */
	idleText?: string;
};

/**
 * A search field for patients: the field finds patients by a part of the PIZ,
 * the first name, or the last name and lists them (at most as many as the
 * backend answers). The backend is asked once the typing rests, and never for
 * empty text; while it answers, when it fails, and when nothing was found, the
 * list says so. Choosing a patient calls `onPick` and nothing else: the search
 * never sets the current patient (rule 1.4 of the scope). Without typing the
 * field shows `idleText`; leaving it without a choice shows that text again.
 */
export function PatientSearch({ onPick, label, disabled = false, testId = patientTestIds.patientSearch, idleText = "" }: PatientSearchProps) {
	const { t } = useTranslation("patient");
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

	const answered = text !== "" && result?.text === text ? result : undefined;
	const noOptionsText = !answered ? t("search.searching") : answered.failed ? t("search.failed") : t("search.noOptions");

	return (
		<Autocomplete<Patient>
			fullWidth
			size="small"
			disabled={disabled}
			value={null}
			inputValue={typed ?? idleText}
			onInputChange={(_event, value, reason) => setTyped(reason === "input" ? value : undefined)}
			onBlur={() => setTyped(undefined)}
			open={open && text !== ""}
			onOpen={() => setOpen(true)}
			onClose={() => setOpen(false)}
			options={answered?.patients ?? []}
			filterOptions={(options) => options}
			getOptionLabel={patientLabel}
			getOptionKey={(patient) => patient.primary_hospital_id}
			isOptionEqualToValue={(option, value) => option.primary_hospital_id === value.primary_hospital_id}
			noOptionsText={noOptionsText}
			onChange={(_event, patient) => patient && onPick(patient)}
			renderOption={({ key, ...props }, patient) => (
				<li key={key} {...props} data-testid={`${testId}-option.${patient.primary_hospital_id}`}>
					{patientLabel(patient)}
				</li>
			)}
			renderInput={({ slotProps, ...params }) => (
				<TextField
					{...params}
					variant="standard"
					label={label ?? t("search.label")}
					slotProps={{ ...slotProps, htmlInput: { ...slotProps?.htmlInput, "data-testid": testId } }}
				/>
			)}
		/>
	);
}
