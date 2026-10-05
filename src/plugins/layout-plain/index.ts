import CropSquareIcon from "@mui/icons-material/CropSquare";
import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * Example plugin for one variant of the base layout: global header only.
 * It contains no business logic. Texts are used with `useTranslation("layout-plain")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
	contributions: [
		{
			slot: "core.main",
			name: "main",
			title: "tab.main",
			icon: CropSquareIcon,
			page: () => import("./pages/MainPage"),
		},
	],
});
