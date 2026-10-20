import type { CurrentPatientStatus } from "./currentPatient";
import type { PatientFormField } from "./patientFormModel";

/** The kebab-case name of a form field in test ids. */
const formFieldName: Record<PatientFormField, string> = {
	first_name: "first-name",
	last_name: "last-name",
	date_of_birth: "date-of-birth",
	sex: "sex",
	primary_hospital_id: "piz",
};

/** Test ids of the patient plugin (architecture rule 7). */
export const patientTestIds = {
	/** The page of the entry `patients`. */
	patientsPage: "patient.patients-page",
	/** The element around the patient table. */
	patientTable: "patient.patient-table",
	/** The (read-only) input of `CurrentPatientField`; its value is the text shown. */
	currentPatientField: "patient.current-patient-field",
	/** The input of `PatientSearchField`. */
	patientSearchField: "patient.patient-search-field",
	/** The entry of the hit list of `PatientSearchField` for the patient with this PIZ. */
	patientSearchOption: (piz: string) => `patient.patient-search-option.${piz}`,
	/** The panel next to the table with the master data form. */
	coreDataPanel: "patient.core-data-panel",
	/** The master data form. */
	form: "patient.form",
	/** The input of a field of the form. */
	formField: (field: PatientFormField) => `patient.form-field.${formFieldName[field]}`,
	/** The error text below a field of the form; only there while the field has an error. */
	formError: (field: PatientFormField) => `patient.form-error.${formFieldName[field]}`,
	formSave: "patient.form-save",
	formCancel: "patient.form-cancel",
	/** The button in the row of the patient with this PIZ that opens the form. */
	editButton: (piz: string) => `patient.edit-button.${piz}`,
	/** The message of `RequirePatient` for a state without a patient. */
	requirePatientMessage: (status: Exclude<CurrentPatientStatus, "found">) => `patient.require-patient.${status}`,
} as const;
