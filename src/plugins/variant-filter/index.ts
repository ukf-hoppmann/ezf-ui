import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * UI of the backend plugin `VariantFilter`: loading the SNV data of patients
 * into the session cache, filtering it, and showing the filtered result in a
 * table. For now only the skeleton; pages, API, and state follow with the
 * planned stories. Texts are used with `useTranslation("variant-filter")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
});

export { variantFilterTestIds } from "./testIds";
