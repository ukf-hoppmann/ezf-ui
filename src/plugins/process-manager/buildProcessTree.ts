import type { FormNode, ProcessTree, SubformNode } from "./processTree";
import { sortNewestFirst } from "./processes";
import { entryLabel, mainFormLabel } from "./treeLabels";
import type { Form, FormField, Process } from "./types";

/** A process as `getProcessById` gives it: with the list of its main forms (without fields). */
export type ProcessWithForms = Process & { forms?: Form[] };

/**
 * The three requests the tree is built from, so that the assembly does not
 * depend on how they reach the backend. `pid` is the `process_id` of a
 * template or the `process_value_id` of a saved process.
 */
export interface TreeRequests {
	process(template: boolean, pid: string): Promise<ProcessWithForms>;
	/** A main form with its fields. */
	form(template: boolean, pid: string, formId: string): Promise<Form>;
	/** An entry of a subform field with its fields; `undefined` when the backend delivers none. */
	entry(pid: string, formId: string, parentFormValueId: string, formValueId: string): Promise<Form | undefined>;
}

/** What to build the tree of: a template (`template: true`, its `process_id`) or a saved process (its `process_value_id`). */
export interface TreeRef {
	template: boolean;
	pid: string;
}

const isActive = (item: { active: boolean | null }) => item.active !== false;
const subformFields = (form: Form): FormField[] =>
	(form.form_fields ?? []).filter((field) => field.field_type === "form" && isActive(field)).sort((a, b) => a.field_order - b.field_order);

/**
 * Builds the skeleton of a process from the existing endpoints: the process
 * with its main forms, each main form with its fields, and in a saved process
 * each entry of a subform field, at any depth. Requests run in parallel; one
 * that fails makes the whole build fail. A later backend endpoint replaces
 * this function's inside only.
 */
export async function buildProcessTree(ref: TreeRef, requests: TreeRequests): Promise<ProcessTree> {
	const { template, pid } = ref;

	async function nodeOf(form: Form, label: string): Promise<FormNode> {
		const subforms = await Promise.all(subformFields(form).map((field) => subformOf(form, field)));
		return {
			form_id: form.form_id,
			form_value_id: form.form_value_id,
			parent_form_value_id: form.parent_form_value_id,
			label,
			active: isActive(form),
			subforms,
		};
	}

	async function subformOf(parent: Form, field: FormField): Promise<SubformNode> {
		const stubs = template ? [] : (field.child_forms ?? []).filter((child) => child.form_value_id);
		const entries = await Promise.all(
			sortNewestFirst(stubs).map(async (stub) => {
				const parentId = stub.parent_form_value_id ?? parent.form_value_id ?? "";
				const entry = (await requests.entry(pid, stub.form_id, parentId, stub.form_value_id!)) ?? stub;
				return nodeOf({ ...entry, form_value_id: stub.form_value_id, parent_form_value_id: parentId }, entryLabel(field, entry));
			}),
		);
		return { field_id: field.field_id, label: field.field_label, child_form_id: field.child_form_id ?? "", options: field.field_options ?? [], entries };
	}

	const process = await requests.process(template, pid);
	const mains = (process.forms ?? []).filter(isActive).sort((a, b) => a.form_position - b.form_position);
	const forms = await Promise.all(
		mains.map(async (meta) => {
			const form = await requests.form(template, pid, meta.form_id);
			const merged: Form = { ...meta, ...form, form_id: meta.form_id, form_value_id: form.form_value_id ?? meta.form_value_id };
			return { ...(await nodeOf(merged, mainFormLabel(merged))), form_position: meta.form_position };
		}),
	);
	return {
		process_id: process.process_id,
		process_value_id: process.process_value_id,
		process_name: process.process_name,
		current_step: process.current_step,
		forms,
	};
}
