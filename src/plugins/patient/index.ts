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
 * Texts are used with `useTranslation("patient")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: patientApi,
	contextParameters: [pizParameter],
});

export { RequirePatient } from "./RequirePatient";
export { useCurrentPatient } from "./useCurrentPatient";
export { usePatientActions, type PatientActions } from "./usePatientActions";
export type { CurrentPatient, CurrentPatientStatus } from "./currentPatient";
export { patientTestIds } from "./testIds";
export type { Patient, PatientIdentifier } from "./types";
