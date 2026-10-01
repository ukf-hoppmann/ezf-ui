import { definePlugin } from "../../../../../../../src/core";

/** Valid itself, but requires the plugin `broken`. */
export const plugin = definePlugin({
	i18n: { de: { title: "Abhängig" }, en: { title: "Dependent" }, fr: { title: "Dépendant" } },
});
