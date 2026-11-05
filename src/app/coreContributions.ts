import ViewListIcon from "@mui/icons-material/ViewList";
import type { Contribution } from "../core";

/**
 * What the core itself contributes to slots (tabs and sidebar entries). Both
 * the plugin registry and the router read this list, so the entries that
 * plugins hang into a sidebar of the core are checked against it.
 *
 * - Tab `overview` with header and sidebar (slot `core.overview`): any plugin
 *   may hang an entry into it without listing a host in `requires`.
 */
export const coreContributions: readonly Contribution[] = [
	{ slot: "core.main", name: "overview", title: "tab.overview", icon: ViewListIcon, layout: { header: true, sidebar: true } },
];
