import { templateParameter } from "../tree/processSelection";

/** `link` (a view link without view parameters) with the view parameter `template` for the template the overview shows. */
export function linkWithTemplate(link: string, templateId: string): string {
	return `${link}${link.includes("?") ? "&" : "?"}${templateParameter}=${encodeURIComponent(templateId)}`;
}
