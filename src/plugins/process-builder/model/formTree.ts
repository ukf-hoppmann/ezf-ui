import { activeFields, activeForms } from "./query";
import type { Template, TemplateForm } from "./types";
import type { TemplateProblem } from "./validate";

/** A node of the tree of the template: a main form, or the subform of a subform field. */
export interface FormTreeNode {
	/** The `form_id` of the form. */
	id: string;
	/** The label of a main form; for a subform the label of its field. */
	label: string;
	kind: "form" | "subform";
	/** For a subform: the subform field it belongs to. */
	fieldId?: string;
	children: FormTreeNode[];
}

function subformsOf(form: TemplateForm): FormTreeNode[] {
	return activeFields(form).flatMap((field) => {
		const child = field.child_forms.find((candidate) => candidate.active);
		if (field.field_type !== "form" || !child) return [];
		return [{ id: child.form_id, label: field.field_label, kind: "subform" as const, fieldId: field.field_id, children: subformsOf(child) }];
	});
}

/** The tree of the active forms: main forms by position, below each the subforms of its subform fields in the order of the fields, at any depth. */
export function buildFormTree(template: Template): FormTreeNode[] {
	return activeForms(template.forms).map((form) => ({ id: form.form_id, label: form.form_label, kind: "form", children: subformsOf(form) }));
}

function flatten(nodes: readonly FormTreeNode[]): FormTreeNode[] {
	return nodes.flatMap((node) => [node, ...flatten(node.children)]);
}

/** The id of the form the editor shows: the one the address names if it is in the tree, else the first main form; none without one. */
export function resolveSelectedForm(template: Template, requested: string | undefined): string | undefined {
	const tree = buildFormTree(template);
	if (requested !== undefined && flatten(tree).some((node) => node.id === requested)) return requested;
	return tree[0]?.id;
}

/**
 * The ids of the forms to mark in the tree after a refused save: forms with a
 * problem of their own, the subform of a subform field with a problem, the form
 * that holds a field with a problem, and the parents of those, so that a
 * collapsed branch still shows it. The problem of the template name marks no form.
 */
export function markedForms(template: Template, problems: readonly TemplateProblem[]): Set<string> {
	const marked = new Set<string>();
	if (problems.length === 0) return marked;
	const ids = new Set(problems.map((problem) => problem.id));
	// Whether the node or something below it has a problem; the node itself is marked when it, its field, or one of its own fields has one.
	const visit = (form: TemplateForm, parents: readonly string[], ownFieldId: string | undefined): void => {
		const fields = form.form_fields.filter((field) => field.active);
		const own = ids.has(form.form_id) || (ownFieldId !== undefined && ids.has(ownFieldId)) || fields.some((field) => ids.has(field.field_id));
		if (own) for (const id of [form.form_id, ...parents]) marked.add(id);
		for (const field of fields) {
			const child = field.child_forms.find((candidate) => candidate.active);
			if (field.field_type === "form" && child) visit(child, [form.form_id, ...parents], field.field_id);
		}
	};
	for (const form of activeForms(template.forms)) visit(form, [], undefined);
	return marked;
}
