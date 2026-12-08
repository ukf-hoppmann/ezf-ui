import { processTemplateParameter, processValueParameter } from "../tree/processSelection";

/**
 * `link` (a view link without view parameters) with the view parameter
 * `processTemplate` for the template the overview shows and, if given,
 * `processValue` for the process of the marked row.
 */
export function linkWithTemplate(link: string, templateId: string, processValueId?: string): string {
	const separator = link.includes("?") ? "&" : "?";
	const marked = processValueId === undefined ? "" : `&${processValueParameter}=${encodeURIComponent(processValueId)}`;
	return `${link}${separator}${processTemplateParameter}=${encodeURIComponent(templateId)}${marked}`;
}
