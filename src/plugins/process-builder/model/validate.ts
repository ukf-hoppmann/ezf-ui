import type { Template, TemplateField, TemplateForm } from "./types";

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
 * Checks the template before saving. Empty names and labels and the separator
 * in them are checked on active elements only: a removed element keeps what it
 * had. Two siblings (main forms; fields of one form) with the same label are
 * flagged whether active or removed, because names are built for all of them
 * and must be unique. One problem per element, the first of: empty, separator,
 * duplicate. The backend checks as well.
 */
export function validateTemplate(template: Template, separator: string): TemplateProblem[] {
	const problems: TemplateProblem[] = [];
	const add = (id: string, element: TemplateProblem["element"], reason: ProblemReason | undefined) => {
		if (reason) problems.push({ id, element, reason });
	};

	add(template.process_id, "template", labelProblem(template.process_name, separator));

	const checkForms = (forms: readonly TemplateForm[], isMain: boolean) => {
		const same = duplicates(forms.map((form) => form.form_label));
		for (const form of forms) {
			// A subform is labelled like its field; the field reports the label.
			if (isMain) add(form.form_id, "form", (form.active ? labelProblem(form.form_label, separator) : undefined) ?? (same.has(form.form_label) ? "duplicate" : undefined));
			checkFields(form.form_fields);
		}
	};
	const checkFields = (fields: readonly TemplateField[]) => {
		const same = duplicates(fields.map((field) => field.field_label));
		for (const field of fields) {
			add(field.field_id, "field", (field.active ? labelProblem(field.field_label, separator) : undefined) ?? (same.has(field.field_label) ? "duplicate" : undefined));
			checkForms(field.child_forms, false);
		}
	};

	checkForms(template.forms, true);
	return problems;
}
