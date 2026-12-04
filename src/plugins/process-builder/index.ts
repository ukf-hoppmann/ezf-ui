import EditIcon from "@mui/icons-material/Edit";
import { definePlugin } from "../../core";
import { processBuilderApi } from "./api";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
import { processBuilderSettingsSchema } from "./properties/settings";

/**
 * The process builder plugin: creates, opens, edits, and saves process
 * templates. It hangs the entry `editor` ("Builder") into the sidebar of the
 * tab `processes` of `process-manager` (slot `process-manager.processes`).
 * It requires
 * `process-manager` for the form engine, the types, and the template list;
 * who may use it is decided by the configuration alone: where the plugin is
 * switched on, it is shown. Settings: see `settings.ts`. Texts are used with
 * `useTranslation("process-builder")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	settingsSchema: processBuilderSettingsSchema,
	api: processBuilderApi,
	contributions: [
		{
			slot: "process-manager.processes",
			name: "editor",
			title: "entry.editor",
			icon: EditIcon,
			page: () => import("./pages/EditorPage"),
		},
	],
});

export { processBuilderTestIds } from "./testIds";
export { useProcessBuilderSettings, type ProcessBuilderSettings } from "./properties/settings";
