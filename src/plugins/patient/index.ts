import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import PeopleIcon from "@mui/icons-material/People";
import ViewListIcon from "@mui/icons-material/ViewList";
import { definePlugin } from "../../core";
import { patientApi } from "./api";
import { pizParameter } from "./currentPatient";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * The patient plugin: it knows the current patient and offers it to other
 * plugins. The patient is not kept in the store: the PIZ stands in the URL
 * (context parameter `piz`), the data in the cache of the plugin's own API.
 * It contributes the tab `overview` with a sidebar (slot `patient.overview`)
 * and the entry `patients` with the patient table, and the tab `details` with
 * a sidebar of its own (slot `patient.details`) for views of the current
 * patient. Plugins that require `patient` hang further entries into these
 * sidebars; without any, `details` shows the notice for an empty sidebar.
 * Texts are used with `useTranslation("patient")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: patientApi,
	contextParameters: [pizParameter],
	contributions: [
		{
			slot: "core.main",
			name: "overview",
			title: "tab.overview",
			icon: ViewListIcon,
			layout: { header: true, sidebar: true },
		},
		{
			slot: "patient.overview",
			name: "patients",
			title: "entry.patients",
			icon: PeopleIcon,
			page: () => import("./pages/PatientsPage"),
		},
		{
			slot: "core.main",
			name: "details",
			title: "tab.details",
			icon: AssignmentIndIcon,
			layout: { header: true, sidebar: true },
		},
	],
});

export { PatientField, type PatientFieldProps } from "./PatientField";
export { RequirePatient } from "./RequirePatient";
export { useCurrentPatient } from "./useCurrentPatient";
export { usePatientActions, type PatientActions } from "./usePatientActions";
export type { CurrentPatient, CurrentPatientStatus } from "./currentPatient";
export { patientTestIds } from "./testIds";
export type { Patient, PatientIdentifier } from "./types";
