import ExtensionIcon from "@mui/icons-material/Extension";
import { definePlugin } from "../../../../../../../src/core";

/** An extension plugin of `molecular-data`: hangs the entry `extra` into its slot. */
export const plugin = definePlugin({
	i18n: { de: { entry: "Zusatz" }, en: { entry: "Extra" }, fr: { entry: "Supplément" } },
	contributions: [{ slot: "molecular-data.genetics", name: "extra", title: "entry", icon: ExtensionIcon, page: () => import("./ExtraPage") }],
});
