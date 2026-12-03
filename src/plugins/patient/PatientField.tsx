import { useTranslation } from "react-i18next";
import { patientLabel } from "./patientLabel";
import { PatientSearch } from "./PatientSearch";
import { patientTestIds } from "./testIds";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientActions } from "./usePatientActions";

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

	const shown = (() => {
		switch (current.status) {
			case "none":
				return "";
			case "found":
				return patientLabel(current.patient);
			default:
				return t(`currentPatient.${current.status}`);
		}
	})();

	return (
		<PatientSearch
			disabled={disabled}
			label={t("currentPatient.label")}
			testId={patientTestIds.patientField}
			idleText={shown}
			onPick={(patient) => selectPatient(patient.primary_hospital_id)}
		/>
	);
}
