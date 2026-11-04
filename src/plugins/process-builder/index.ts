import EditNoteIcon from "@mui/icons-material/EditNote";
import EditIcon from "@mui/icons-material/Edit";
import { definePlugin } from "../../core";
import { processBuilderApi } from "./api";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
import { processBuilderSettingsSchema } from "./settings";

/**
 * The process builder plugin: creates, opens, edits, and saves process
 * templates. It has its own tab `templates` with a sidebar (slot
 * `process-builder.templates`) and one entry `editor`. It requires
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
			slot: "core.main",
			name: "templates",
			title: "tab.templates",
			icon: EditNoteIcon,
			layout: { sidebar: true },
		},
		{
			slot: "process-builder.templates",
			name: "editor",
			title: "entry.editor",
			icon: EditIcon,
			page: () => import("./pages/EditorPage"),
		},
	],
});

export { processBuilderTestIds } from "./testIds";
export { useProcessBuilderSettings, type ProcessBuilderSettings } from "./settings";
