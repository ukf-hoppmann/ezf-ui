import { processManagerApi } from "../api";

/**
 * Makes the plugin load its list of templates anew, for the plugin that changes
 * templates (`process-builder`): dispatch the result, so that „Neuer Prozess“
 * shows a saved template. Not the template list of the builder itself.
 */
export const invalidateTemplateList = () => processManagerApi.util.invalidateTags([{ type: "TemplateList" }]);
