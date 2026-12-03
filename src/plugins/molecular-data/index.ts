import ScienceIcon from "@mui/icons-material/Science";
import TuneIcon from "@mui/icons-material/Tune";
import { definePlugin } from "../../core";
import { molecularDataApi } from "./api";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * The area for molecular (at first genetic) data, built like
 * `process-manager`: it contributes the tab `genetics` with header and
 * sidebar (slot `molecular-data.genetics`) and hangs into it the entry
 * `filter` (feature `filter`). Plugins that require `molecular-data` hang
 * further entries into this sidebar. The selection and loading of patients'
 * data and the endpoints of the backend plugin `VariantFilter` follow. Texts
 * are used with `useTranslation("molecular-data")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	api: molecularDataApi,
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
	],
});

export { molecularDataTestIds } from "./testIds";
