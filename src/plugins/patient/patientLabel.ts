import type { Patient } from "./types";

/** "First Last (PIZ)": how a patient is shown in `PatientSearch` and `PatientField`. */
export const patientLabel = (patient: Patient) => `${patient.first_name} ${patient.last_name} (${patient.primary_hospital_id})`;
