import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * Minimal plugin without business logic: the template for new plugins. It
 * grows with the plugin contract. Texts are used with `useTranslation("example")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
});
