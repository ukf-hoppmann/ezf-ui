import AccountTreeIcon from "@mui/icons-material/AccountTree";
import { definePlugin } from "../../core";
import { processManagerApi } from "./api";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * The process manager plugin: the processes of the current patient (from the
 * plugin `patient`), new ones from a template, and their forms. It hangs the
 * entry `processes` (feature `processes`) into the sidebar of the tab
 * `details` of `patient` (slot `patient.details`). The template picker is
 * part of the public API without a feature, so that other parts and plugins
 * can use it. Texts are used with `useTranslation("process-manager")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: processManagerApi,
	contributions: [
		{
			slot: "patient.details",
			name: "processes",
			title: "entry.processes",
			icon: AccountTreeIcon,
			feature: "processes",
			page: () => import("./pages/ProcessesPage"),
		},
	],
});

export { TemplatePicker, type TemplatePickerProps } from "./TemplatePicker";
export { processManagerTestIds, type ProcessesNotice } from "./testIds";
export { applyBoolPresets } from "./applyBoolPresets";
export { fieldRegister, type FieldComponent, type FieldComponentProps } from "./fieldRegister";
export { FormView, type FormViewProps } from "./FormView";
export { useGetProcessTreeQuery } from "./api";
export type { TreeRef } from "./buildProcessTree";
export { findFormNode, type FormNode, type ProcessTree, type SubformNode } from "./processTree";
export { ProcessTreeView, type ProcessTreeViewProps } from "./ProcessTreeView";
export { replaceFieldValue } from "./replaceFieldValue";
export { validateForm, type TakenValues } from "./validateForm";
export type {
	EnumOption,
	FieldError,
	FieldOption,
	FieldOptionType,
	FieldType,
	FieldValue,
	Form,
	FormField,
	FormValidation,
	Process,
} from "./types";
