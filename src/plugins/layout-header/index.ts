import ViewAgendaIcon from "@mui/icons-material/ViewAgenda";
import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * Example plugin for one variant of the base layout: global header and sub header.
 * It contains no business logic. Texts are used with `useTranslation("layout-header")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	contributions: [
		{
			slot: "core.main",
			name: "main",
			title: "tab.main",
			icon: ViewAgendaIcon,
			page: () => import("./pages/MainPage"),
			layout: { header: true },
		},
	],
});
