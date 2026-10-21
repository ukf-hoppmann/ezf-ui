import { Box, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { v4 as uuid } from "uuid";
import { PatientForm } from "./PatientForm";
import { emptyPatientFormValues, type PatientFormValues } from "./patientFormModel";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";
import { usePatientSave } from "./usePatientSave";

export interface NewPatientPanelProps {
	/** Called after the patient was saved, with their PIZ. */
	onSaved(piz: string): void;
	onCancel(): void;
	onDirtyChange?(changed: boolean): void;
}

/**
 * The form for a new patient with a title, empty at the start. It needs no
 * current patient. The internal id is made once when the panel appears and
 * stays the same if saving is tried again after a failure. Saving asks the
 * backend; if that fails or the backend does not accept the patient (e.g. the
 * PIZ is taken), the user gets a dialog and the form keeps what was typed.
 */
export function NewPatientPanel({ onSaved, onCancel, onDirtyChange }: NewPatientPanelProps) {
	const { t } = useTranslation("patient");
	const { save } = usePatientSave();
	const [blank] = useState<Patient>(() => ({ id: uuid(), first_name: "", last_name: "", date_of_birth: "", sex: "u", primary_hospital_id: "", identifiers: [] }));

	const create = async (values: PatientFormValues) => {
		await save(blank, values, true);
		onSaved(values.primary_hospital_id);
	};

	return (
		<Box data-testid={patientTestIds.newPatientPanel} sx={{ p: 2 }}>
			<Typography variant="h6" component="h2" sx={{ mb: 2 }}>
				{t("newPatient.title")}
			</Typography>
			<PatientForm initial={emptyPatientFormValues} onSubmit={create} onCancel={onCancel} onDirtyChange={onDirtyChange} />
		</Box>
	);
}
