import ViewListIcon from "@mui/icons-material/ViewList";
import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * Minimal plugin without business logic: the template for new plugins. It
 * grows with the plugin contract. Texts are used with `useTranslation("example")`.
 * It contributes one tab whose page asks for a header area and fills it.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	contributions: [
		{
			slot: "core.main",
			name: "overview",
			title: "tab.overview",
			icon: ViewListIcon,
			page: () => import("./pages/OverviewPage"),
			layout: { header: true },
		},
	],
});
