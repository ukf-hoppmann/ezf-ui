import { activeFields, activeForms } from "./query";
import type { Template, TemplateForm } from "./types";

export type ProblemReason = "empty" | "separator" | "duplicate";

/** What is wrong with one element, by id. */
export interface TemplateProblem {
	id: string;
	element: "template" | "form" | "field";
	reason: ProblemReason;
}

function labelProblem(label: string, separator: string): ProblemReason | undefined {
	if (label.trim() === "") return "empty";
	if (label.includes(separator)) return "separator";
	return undefined;
}

/** Labels that occur more than once among the siblings. */
function duplicates(labels: readonly string[]): Set<string> {
	return new Set(labels.filter((label, index) => labels.indexOf(label) !== index));
}

/**
 * Checks the active elements before saving: no empty name or label, no
 * separator in a name or label, no two siblings (main forms; fields of one form)
 * with the same label. One problem per element, the first of: empty, separator,
 * duplicate. Removed elements are not checked; the backend checks as well.
 */
export function validateTemplate(template: Template, separator: string): TemplateProblem[] {
	const problems: TemplateProblem[] = [];
	const add = (id: string, element: TemplateProblem["element"], reason: ProblemReason | undefined) => {
		if (reason) problems.push({ id, element, reason });
	};

	add(template.process_id, "template", labelProblem(template.process_name, separator));

	const checkFields = (form: TemplateForm) => {
		const fields = activeFields(form);
		const same = duplicates(fields.map((field) => field.field_label));
		for (const field of fields) {
			add(field.field_id, "field", labelProblem(field.field_label, separator) ?? (same.has(field.field_label) ? "duplicate" : undefined));
			for (const child of field.child_forms.filter((candidate) => candidate.active)) checkFields(child);
		}
	};

	const mainForms = activeForms(template.forms);
	const sameForms = duplicates(mainForms.map((form) => form.form_label));
	for (const form of mainForms) {
		add(form.form_id, "form", labelProblem(form.form_label, separator) ?? (sameForms.has(form.form_label) ? "duplicate" : undefined));
		checkFields(form);
	}
	return problems;
}
