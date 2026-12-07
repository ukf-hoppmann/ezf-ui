import PeopleIcon from "@mui/icons-material/People";
import { definePlugin } from "../../core";
import { patientApi } from "./api";
import { pizParameter } from "./currentPatient";
import { editAction } from "./rowActions/editAction";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * The patient plugin: it knows the current patient and offers it to other
 * plugins. The patient is not kept in the store: the PIZ stands in the URL
 * (context parameter `piz`), the data in the cache of the plugin's own API.
 * It has no tab of its own: it hangs the entry `patients` with the patient
 * table into the sidebar of the tab `overview` of the core (slot
 * `core.overview`).
 * Texts are used with `useTranslation("patient")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: patientApi,
	actionSlots: ["row-actions"],
	actions: [editAction],
	contextParameters: [pizParameter],
	contributions: [
		{
			slot: "core.overview",
			name: "patients",
			title: "entry.patients",
			icon: PeopleIcon,
			page: () => import("./pages/PatientsPage"),
		},
	],
});

export { PatientField, type PatientFieldProps } from "./PatientField";
export { PatientSearch, type PatientSearchProps } from "./PatientSearch";
export { RequirePatient } from "./RequirePatient";
export { useCurrentPatient } from "./useCurrentPatient";
export { usePatientActions, type PatientActions } from "./usePatientActions";
export type { CurrentPatient, CurrentPatientStatus } from "./currentPatient";
export { patientRowActionsSlot, type PatientRowAction } from "./rowActions/rowActions";
export { patientTestIds } from "./testIds";
export type { Patient, PatientIdentifier } from "./types";
