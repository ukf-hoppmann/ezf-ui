import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { PatientForm } from "./PatientForm";
import { patientFormValues, type PatientFormValues } from "./patientFormModel";
import { RequirePatient } from "./RequirePatient";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientSave } from "./usePatientSave";

export interface CoreDataPanelProps {
	/** Called after the patient was saved, with the PIZ the patient has now (it may have been changed). */
	onSaved(piz: string): void;
	onCancel(): void;
	onDirtyChange?(changed: boolean): void;
}

/**
 * The master data of the current patient as a form with a title: it shows the
 * usual message while there is no loaded patient, otherwise the form, which
 * starts anew for every patient. Saving asks the backend; if that fails or the
 * backend does not accept the patient, the user gets a dialog and the form
 * keeps what was typed.
 */
export function CoreDataPanel({ onSaved, onCancel, onDirtyChange }: CoreDataPanelProps) {
	const { t } = useTranslation("patient");
	const current = useCurrentPatient();
	const { save } = usePatientSave();

	const saveChanges = async (patient: Patient, values: PatientFormValues) => {
		await save(patient, values, false);
		onSaved(values.primary_hospital_id);
	};

	return (
		<Box data-testid={patientTestIds.coreDataPanel} sx={{ p: 2 }}>
			<Typography variant="h6" component="h2" sx={{ mb: 2 }}>
				{t("form.title")}
			</Typography>
			<RequirePatient>
				{current.status === "found" && (
					<PatientForm
						key={current.patient.id}
						initial={patientFormValues(current.patient)}
						onSubmit={(values) => saveChanges(current.patient, values)}
						onCancel={onCancel}
						onDirtyChange={onDirtyChange}
					/>
				)}
			</RequirePatient>
		</Box>
	);
}
