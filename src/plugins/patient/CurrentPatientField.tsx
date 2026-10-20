import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { patientTestIds } from "./testIds";
import { useCurrentPatient } from "./useCurrentPatient";

/**
 * Shows the current patient with name and PIZ for a header. It is empty while
 * no patient is selected and says in words when the patient is loading, was
 * not found, or could not be loaded. The text sits in a read-only input, so
 * it can be selected and copied.
 */
export function CurrentPatientField() {
	const { t } = useTranslation("patient");
	const current = useCurrentPatient();

	const text = (() => {
		switch (current.status) {
			case "none":
				return "";
			case "found":
				return `${current.patient.first_name} ${current.patient.last_name} (${current.patient.primary_hospital_id})`;
			default:
				return t(`currentPatient.${current.status}`);
		}
	})();

	return (
		<TextField
			size="small"
			variant="standard"
			fullWidth
			label={t("currentPatient.label")}
			value={text}
			slotProps={{ htmlInput: { readOnly: true, "data-testid": patientTestIds.currentPatientField } }}
		/>
	);
}
