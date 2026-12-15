import ScienceIcon from "@mui/icons-material/Science";
import TuneIcon from "@mui/icons-material/Tune";
import ViewAgendaIcon from "@mui/icons-material/ViewAgenda";
import { definePlugin } from "../../core";
import { molecularDataApi } from "./api";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
import { draftReducer } from "./selection/draftSlice";
import { paperSettingsSchema } from "./variants/paperLayoutSource";

/**
 * The area for molecular (at first genetic) data, built like
 * `process-manager`: it contributes the tab `genetics` with header and
 * sidebar (slot `molecular-data.genetics`) and hangs into it the entry
 * `filter` (feature `filter`) and `variants` (feature `variants`, the variants as papers). Its store slice holds the draft of the next load
 * (only differences from the loaded state; plugin-internal). Plugins that require `molecular-data` hang
 * further entries into this sidebar. Its own API (`molecular-data.api`) talks to
 * the backend plugin `VariantFilter`; `useLoadedState` offers the loaded state.
 * The page `filter` holds the loading area (choose and load patients, the
 * loaded state, the banners of the state). Texts are used with
 * `useTranslation("molecular-data")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: molecularDataApi,
	reducer: draftReducer,
	settingsSchema: paperSettingsSchema,
	contributions: [
		{
			slot: "core.main",
			name: "genetics",
			title: "tab.genetics",
			icon: ScienceIcon,
			layout: { header: true, sidebar: true },
		},
		{
			slot: "molecular-data.genetics",
			name: "filter",
			title: "entry.filter",
			icon: TuneIcon,
			feature: "filter",
			page: () => import("./pages/FilterPage"),
		},
		{
			slot: "molecular-data.genetics",
			name: "variants",
			title: "entry.variants",
			icon: ViewAgendaIcon,
			feature: "variants",
			page: () => import("./pages/VariantsPage"),
		},
	],
});

export { useLoadedState } from "./state/useLoadedState";
export type { LoadedState } from "./state/loadedState";
export type { SnvFilterState, SnvPatientRef, SnvWarning } from "./types";
export { molecularDataTestIds } from "./testIds";
