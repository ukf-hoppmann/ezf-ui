import type { Patient } from "./types";

/** What is typed into the master data form: texts, and the sex or none chosen yet. */
export type PatientFormValues = {
	first_name: string;
	last_name: string;
	/** `YYYY-MM-DD`, as the date input and the backend have it. */
	date_of_birth: string;
	sex: Patient["sex"] | "";
	primary_hospital_id: string;
};

export type PatientFormField = keyof PatientFormValues;

/** The fields in the order of the form. */
export const patientFormFields: readonly PatientFormField[] = ["first_name", "last_name", "date_of_birth", "sex", "primary_hospital_id"];

/** Why a field is not valid. */
export type PatientFormError = "required" | "pizFormat" | "dateInvalid" | "dateFuture";

export type PatientFormErrors = Partial<Record<PatientFormField, PatientFormError>>;

export const emptyPatientFormValues: PatientFormValues = { first_name: "", last_name: "", date_of_birth: "", sex: "", primary_hospital_id: "" };

/** The form values of a patient; without a patient the empty form (the creation uses it). */
export function patientFormValues(patient?: Patient): PatientFormValues {
	if (!patient) return emptyPatientFormValues;
	return {
		first_name: patient.first_name,
		last_name: patient.last_name,
		date_of_birth: patient.date_of_birth,
		sex: patient.sex,
		primary_hospital_id: patient.primary_hospital_id,
	};
}

/** The PIZ has exactly 8 digits. */
const pizPattern = /^\d{8}$/;

function isRealDate(text: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
	const [year, month, day] = text.split("-").map(Number) as [number, number, number];
	const date = new Date(year, month - 1, day);
	return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function isoDay(date: Date): string {
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The errors of a form; a valid form has none. All fields are required, the
 * PIZ has 8 digits, the date of birth is a real date and not in the future
 * (`today` is the day it is compared with).
 */
export function validatePatientForm(values: PatientFormValues, today: Date = new Date()): PatientFormErrors {
	const errors: PatientFormErrors = {};
	if (!values.first_name.trim()) errors.first_name = "required";
	if (!values.last_name.trim()) errors.last_name = "required";
	if (!values.date_of_birth) errors.date_of_birth = "required";
	else if (!isRealDate(values.date_of_birth)) errors.date_of_birth = "dateInvalid";
	else if (values.date_of_birth > isoDay(today)) errors.date_of_birth = "dateFuture";
	if (!values.sex) errors.sex = "required";
	if (!values.primary_hospital_id) errors.primary_hospital_id = "required";
	else if (!pizPattern.test(values.primary_hospital_id)) errors.primary_hospital_id = "pizFormat";
	return errors;
}

/** The patient with the values of the form; id and identifiers stay. The form must be valid. */
export function applyFormValues(patient: Patient, values: PatientFormValues): Patient {
	if (!values.sex) throw new Error("the form has no sex: validate it first");
	return {
		...patient,
		first_name: values.first_name.trim(),
		last_name: values.last_name.trim(),
		date_of_birth: values.date_of_birth,
		sex: values.sex,
		primary_hospital_id: values.primary_hospital_id,
	};
}

/** Whether any field differs. */
export function isPatientFormChanged(initial: PatientFormValues, current: PatientFormValues): boolean {
	return patientFormFields.some((field) => initial[field] !== current[field]);
}
