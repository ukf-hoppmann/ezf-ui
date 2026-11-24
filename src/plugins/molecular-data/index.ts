import { definePlugin } from "../../core";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

/**
 * The area for molecular (at first genetic) data, built like
 * `process-manager`: it will own the main route "Genetics" with header and
 * sidebar, the selection and loading of patients' data, and its pages as
 * features (first the variant filter). It talks to the backend plugin
 * `VariantFilter`. For now only the skeleton. Texts are used with
 * `useTranslation("molecular-data")`.
 */
export const plugin = definePlugin({
	i18n: { de, en, fr },
});

export { molecularDataTestIds } from "./testIds";
