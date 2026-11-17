import { usePluginSettings, type SettingsSchema } from "../../../core";

/** The settings of the process builder: `plugins.process-builder.settings` in `plugins.json`. */
export interface ProcessBuilderSettings {
	/** Joins the labels to the names of forms and fields (`Process<S>Form<S>Field`); must not occur in a label. */
	nameSeparator: string;
}

export const processBuilderSettingsSchema: SettingsSchema = {
	type: "object",
	properties: {
		nameSeparator: { type: "string", minLength: 1, default: "|$|" },
	},
	additionalProperties: false,
};

/** The checked settings of the process builder, defaults filled in. */
export const useProcessBuilderSettings = () => usePluginSettings<ProcessBuilderSettings>();
