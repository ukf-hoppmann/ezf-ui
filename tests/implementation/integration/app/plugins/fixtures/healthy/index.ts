import { definePlugin } from "../../../../../../../src/core";

/** Plugin without a problem; stays active when others fail. */
export const plugin = definePlugin({
	i18n: { de: { title: "Gesund" }, en: { title: "Healthy" }, fr: { title: "Sain" } },
});
