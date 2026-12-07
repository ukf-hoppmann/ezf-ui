import AccountTreeIcon from "@mui/icons-material/AccountTree";
import TableChartIcon from "@mui/icons-material/TableChart";
import { definePlugin } from "../../core";
import { processManagerApi } from "./api";
import { openProcessesAction } from "./entries/openProcessesAction";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
import { processManagerReducer } from "./tree/processSort";

/**
 * The process manager plugin: the processes of the current patient (from the
 * plugin `patient`), new ones from a template, and their forms. It
 * contributes the tab `processes` with header and sidebar (slot
 * `process-manager.processes`) and hangs into it the entry `processes`
 * (feature `processes`) and the entry `process-overview` (feature
 * `process-overview`), a table of all patients with a process. Plugins that
 * require `process-manager` hang further entries into this sidebar. The
 * row action `open-processes` (slot `patient.row-actions`, feature
 * `processes`) opens the processes of a patient from the patient table. The
 * template picker is part of the public API without a feature, so that other
 * parts and plugins can use it. Texts are used with
 * `useTranslation("process-manager")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: processManagerApi,
	reducer: processManagerReducer,
	actions: [openProcessesAction],
	contributions: [
		{
			slot: "core.main",
			name: "processes",
			title: "tab.processes",
			icon: AccountTreeIcon,
			layout: { header: true, sidebar: true },
		},
		{
			slot: "process-manager.processes",
			name: "processes",
			title: "entry.processes",
			icon: AccountTreeIcon,
			feature: "processes",
			page: () => import("./pages/ProcessesPage"),
		},
		{
			slot: "process-manager.processes",
			name: "process-overview",
			title: "entry.processOverview",
			icon: TableChartIcon,
			feature: "process-overview",
			page: () => import("./pages/ProcessOverviewPage"),
		},
	],
});

export { TemplatePicker, type TemplatePickerProps } from "./templates/TemplatePicker";
export { processManagerTestIds, type ProcessesNotice } from "./testIds";
export { applyBoolPresets } from "./form/applyBoolPresets";
export { fieldRegister, type FieldComponent, type FieldComponentProps } from "./fields/fieldRegister";
export { FormView, type FormViewProps } from "./form/FormView";
export { SubformOpenProvider, type SubformOpen } from "./fields/subformOpen";
export { useGetProcessTreeQuery } from "./api";
export { invalidateTemplateList } from "./templates/invalidateTemplateList";
export type { TreeRef } from "./tree/processTree";
export { findFormNode, type FormNode, type ProcessTree, type SubformNode } from "./tree/processTree";
export { ProcessTreeView, type ProcessTreeViewProps } from "./tree/ProcessTreeView";
export { replaceFieldValue } from "./form/replaceFieldValue";
export { validateForm, type TakenValues } from "./form/validateForm";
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
