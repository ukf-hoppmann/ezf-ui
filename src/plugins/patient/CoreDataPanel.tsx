import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { modals } from "../../core";
import { persistCacheKey, usePersistPatientMutation } from "./api";
import { PatientForm } from "./PatientForm";
import { applyFormValues, patientFormValues, type PatientFormValues } from "./patientFormModel";
import { RequirePatient } from "./RequirePatient";
import { patientTestIds } from "./testIds";
import { useCurrentPatient } from "./useCurrentPatient";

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
	const [persist] = usePersistPatientMutation({ fixedCacheKey: persistCacheKey });

	const save = async (patient: Parameters<typeof applyFormValues>[0], values: PatientFormValues) => {
		try {
			const result = await persist({ patient: applyFormValues(patient, values), isNew: false }).unwrap();
			if (result.status === "rejected") {
				void modals.alert({
					severity: "error",
					title: t("coreData.saveRejected"),
					message: result.message,
					details: result.details ? [{ label: t("coreData.details"), value: result.details }] : undefined,
				});
				throw new Error("the backend did not accept the patient");
			}
		} catch (error) {
			// A rejection was told to the user above; everything else is a failed request.
			if (!(error instanceof Error && error.message === "the backend did not accept the patient")) {
				void modals.alert({ severity: "error", title: t("coreData.saveFailed") });
			}
			throw error;
		}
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
						onSubmit={(values) => save(current.patient, values)}
						onCancel={onCancel}
						onDirtyChange={onDirtyChange}
					/>
				)}
			</RequirePatient>
		</Box>
	);
}
