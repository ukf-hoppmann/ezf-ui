import LooksOneIcon from "@mui/icons-material/LooksOne";
import LooksTwoIcon from "@mui/icons-material/LooksTwo";
import ViewSidebarIcon from "@mui/icons-material/ViewSidebar";
import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * Example plugin for one variant of the base layout: global header and sidebar.
 * It contains no business logic. Texts are used with `useTranslation("layout-sidebar")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	contributions: [
		{
			slot: "core.main",
			name: "main",
			title: "tab.main",
			icon: ViewSidebarIcon,
			layout: { sidebar: true },
		},
		{
			slot: "layout-sidebar.main",
			name: "first",
			title: "entry.first",
			icon: LooksOneIcon,
			page: () => import("./pages/FirstPage"),
		},
		{
			slot: "layout-sidebar.main",
			name: "second",
			title: "entry.second",
			icon: LooksTwoIcon,
			page: () => import("./pages/SecondPage"),
		},
	],
});
