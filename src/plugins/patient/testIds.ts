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
	/** The input of `PatientField`; its value is the text shown (the current patient, or the typed search text). */
	patientField: "patient.patient-field",
	/** The entry of the hit list of `PatientField` for the patient with this PIZ. */
	patientFieldOption: (piz: string) => `patient.patient-field-option.${piz}`,
	/** The input of `PatientSearch` when no `testId` is given; its value is the text shown. */
	patientSearch: "patient.patient-search",
	/** The entry of the hit list of `PatientSearch` (default test id) for the patient with this PIZ. */
	patientSearchOption: (piz: string) => `patient.patient-search-option.${piz}`,
	/** The panel next to the table with the master data form. */
	coreDataPanel: "patient.core-data-panel",
	/** The button in the header of the page that opens the form for a new patient. */
	newPatientButton: "patient.new-patient-button",
	/** The panel next to the table with the form for a new patient. */
	newPatientPanel: "patient.new-patient-panel",
	/** The master data form. */
	form: "patient.form",
	/** The input of a field of the form. */
	formField: (field: PatientFormField) => `patient.form-field.${formFieldName[field]}`,
	/** The error text below a field of the form; only there while the field has an error. */
	formError: (field: PatientFormField) => `patient.form-error.${formFieldName[field]}`,
	formSave: "patient.form-save",
	formCancel: "patient.form-cancel",
	/** The three-dots button in the row of the patient with this PIZ; there only if an action is in the menu. */
	rowActionsMenu: (piz: string) => `patient.row-actions-menu.${piz}`,
	/** The icon link or menu item of the action `name` of the plugin `ownerId` for the patient with this PIZ; a menu item exists only while the menu is open. */
	rowAction: (ownerId: string, name: string, piz: string) => `patient.row-action.${ownerId}.${name}.${piz}`,
	/** The message of `RequirePatient` for a state without a patient. */
	requirePatientMessage: (status: Exclude<CurrentPatientStatus, "found">) => `patient.require-patient.${status}`,
	/** The retry button of `RequirePatient` after a failed request. */
	requirePatientRetry: "patient.require-patient-retry",
} as const;
