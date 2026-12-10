import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { banners, useReportRequestError } from "../../core";
import { persistCacheKey, usePersistPatientMutation } from "./api";
import { applyFormValues, type PatientFormValues } from "./patientFormModel";
import type { Patient } from "./types";

/** How long the note about a successful save stays. */
const savedBannerMs = 4000;

export interface PatientSave {
	/**
	 * Saves `patient` with the typed values: as a new patient (`isNew`) or as the
	 * changes of an existing one. Every error answer, a rejection by the backend
	 * included, goes to the core (`useReportRequestError`), which shows the
	 * message of the backend. Then the promise rejects, so the form keeps what
	 * was typed. The form values must be valid.
	 */
	save(patient: Patient, values: PatientFormValues, isNew: boolean): Promise<void>;
}

/**
 * Saving a patient from a form, shared by editing the master data and creating
 * a patient. All saves share one state (`persistCacheKey`), so the patient
 * table can see that one happened.
 */
export function usePatientSave(): PatientSave {
	const { t } = useTranslation("patient");
	const [persist] = usePersistPatientMutation({ fixedCacheKey: persistCacheKey });
	const reportRequestError = useReportRequestError();

	const save = useCallback(
		async (patient: Patient, values: PatientFormValues, isNew: boolean) => {
			try {
				await persist({ patient: applyFormValues(patient, values), isNew }).unwrap();
				banners.show({ severity: "success", message: t("form.saved"), autoHideMs: savedBannerMs });
			} catch (error) {
				void reportRequestError(error, { action: "save-patient", message: "saving the patient failed", userMessage: t("coreData.saveFailed"), rejectedTitle: t("coreData.saveRejected") });
				throw error;
			}
		},
		[persist, reportRequestError, t],
	);

	return { save };
}
