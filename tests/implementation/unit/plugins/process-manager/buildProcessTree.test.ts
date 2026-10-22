// The shapes of the backend answers here are derived from src_old (TemplateLoader,
// ProductiveRecursiveFormApi, FormRecursionField); the OpenAPI description of the
// backend documents no answer schemas, and they are not checked against real answers yet.
import { describe, expect, it, vi } from "vitest";
import { buildProcessTree, type ProcessWithForms, type TreeRequests } from "../../../../../src/plugins/process-manager/buildProcessTree";
import type { FieldOption, Form, FormField } from "../../../../../src/plugins/process-manager/types";
import { field, form } from "../../../../helpers/processManagerForms";

const formMeta = (form_id: string, form_position: number, extra: Partial<Form> = {}): Form => ({
	form_id,
	form_name: form_id,
	form_label: `Formular ${form_id}`,
	form_position,
	active: true,
	created_at: "2026-10-01 08:00:00",
	...extra,
});
const withFields = (meta: Form, ...fields: FormField[]): Form => ({ ...meta, form_fields: fields });
const labelOption: FieldOption = { id: "o-l", option: "child_formvalue_label", active: true, value: { active: ["name"], inactive: [] } };
const stub = (form_id: string, form_value_id: string, parent_form_value_id: string, created_at: string): Form => ({ ...formMeta(form_id, 0), form_value_id, parent_form_value_id, created_at });

/** Fake requests that answer from the given maps and record the calls. */
function requestsFrom(answers: { process: ProcessWithForms; forms: Record<string, Form>; entries?: Record<string, Form | undefined> }) {
	const requests = {
		process: vi.fn(async () => answers.process),
		form: vi.fn(async (_template: boolean, _pid: string, formId: string) => answers.forms[formId]!),
		entry: vi.fn(async (_pid: string, _formId: string, _parent: string, formValueId: string) => answers.entries?.[formValueId]),
	} satisfies TreeRequests;
	return requests;
}

describe("buildProcessTree for a template", () => {
	const process: ProcessWithForms = {
		process_id: "t-1",
		process_name: "Aufnahme",
		current_step: 1,
		changed_at: "",
		created_at: "",
		forms: [formMeta("f-b", 2), formMeta("f-off", 3, { active: false }), formMeta("f-a", 1)],
	};
	const forms = {
		"f-a": withFields(formMeta("f-a", 1), field("txt", "str"), field("sub", "form", { field_label: "Vorerkrankungen", field_order: 2, child_form_id: "f-child" }), field("old", "form", { active: false })),
		"f-b": withFields(formMeta("f-b", 2)),
	};

	it("has the active main forms by position, without form_value_id, and their active subform fields without entries", async () => {
		const requests = requestsFrom({ process, forms });
		const tree = await buildProcessTree({ template: true, pid: "t-1" }, requests);
		expect(tree).toEqual({
			process_id: "t-1",
			process_value_id: undefined,
			process_name: "Aufnahme",
			current_step: 1,
			forms: [
				{ form_id: "f-a", form_value_id: undefined, parent_form_value_id: undefined, form_position: 1, label: "Formular f-a", active: true, subforms: [{ field_id: "sub", label: "Vorerkrankungen", child_form_id: "f-child", options: [], entries: [] }] },
				{ form_id: "f-b", form_value_id: undefined, parent_form_value_id: undefined, form_position: 2, label: "Formular f-b", active: true, subforms: [] },
			],
		});
	});

	it("asks for the process and each active main form as a template, and for no entry", async () => {
		const requests = requestsFrom({ process, forms });
		await buildProcessTree({ template: true, pid: "t-1" }, requests);
		expect(requests.process).toHaveBeenCalledWith(true, "t-1");
		expect(requests.form.mock.calls.map((call) => call.slice(0, 3)).sort()).toEqual([
			[true, "t-1", "f-a"],
			[true, "t-1", "f-b"],
		]);
		expect(requests.entry).not.toHaveBeenCalled();
	});

	it("has no forms when the process lists none", async () => {
		const tree = await buildProcessTree({ template: true, pid: "t-1" }, requestsFrom({ process: { ...process, forms: undefined }, forms: {} }));
		expect(tree.forms).toEqual([]);
	});
});

describe("buildProcessTree for a saved process", () => {
	const process: ProcessWithForms = {
		process_id: "t-1",
		process_value_id: "p-1",
		process_name: "Aufnahme",
		current_step: 2,
		changed_at: "",
		created_at: "",
		forms: [formMeta("f-main", 1, { form_value_id: "v-main" }), formMeta("f-empty", 2)],
	};
	const subField = field("sub", "form", {
		field_label: "Vorerkrankungen",
		child_form_id: "f-child",
		child_forms: [stub("f-child", "v-old", "v-main", "2026-01-01 08:00:00"), stub("f-child", "v-new", "v-main", "2026-10-12 14:03:00")],
	});
	const labelledField = field("sub", "form", { field_label: "Vorerkrankungen", field_options: [labelOption], child_form_id: "f-child", child_forms: subField.child_forms });
	const deepField = field("deep", "form", { field_label: "Befunde", child_form_id: "f-deep", child_forms: [stub("f-deep", "v-deep", "v-new", "2026-10-13 09:00:00")] });
	const entries: Record<string, Form | undefined> = {
		"v-old": { ...withFields(stub("f-child", "v-old", "v-main", "2026-01-01 08:00:00"), field("name", "str", { field_value: "Asthma" })) },
		"v-new": { ...withFields(stub("f-child", "v-new", "v-main", "2026-10-12 14:03:00"), field("name", "str", { field_value: "Diabetes" }), deepField) },
		"v-deep": withFields(stub("f-deep", "v-deep", "v-new", "2026-10-13 09:00:00")),
	};
	const forms = {
		"f-main": withFields(formMeta("f-main", 1, { form_value_id: "v-main" }), subField),
		"f-empty": withFields(formMeta("f-empty", 2), field("sub2", "form", { field_label: "Medikamente", child_form_id: "f-med" })),
	};

	it("loads every entry with process, form, parent, and its own id, at any depth", async () => {
		const requests = requestsFrom({ process, forms, entries });
		await buildProcessTree({ template: false, pid: "p-1" }, requests);
		expect(requests.process).toHaveBeenCalledWith(false, "p-1");
		expect(requests.form).toHaveBeenCalledWith(false, "p-1", "f-main");
		expect(requests.entry.mock.calls.sort()).toEqual([
			["p-1", "f-child", "v-main", "v-new"],
			["p-1", "f-child", "v-main", "v-old"],
			["p-1", "f-deep", "v-new", "v-deep"],
		]);
	});

	it("puts the entries under their field, the newest first, with ids, parent, and label", async () => {
		const tree = await buildProcessTree({ template: false, pid: "p-1" }, requestsFrom({ process, forms, entries }));
		expect(tree.process_value_id).toBe("p-1");
		const [main, empty] = tree.forms;
		expect(main!.form_value_id).toBe("v-main");
		const subform = main!.subforms[0]!;
		expect(subform.entries.map((entry) => [entry.form_value_id, entry.parent_form_value_id, entry.label])).toEqual([
			["v-new", "v-main", "Vorerkrankungen : 2026-10-12 14:03"],
			["v-old", "v-main", "Vorerkrankungen : 2026-01-01 08:00"],
		]);
		expect(subform.entries[0]!.subforms).toEqual([
			{
				field_id: "deep",
				label: "Befunde",
				child_form_id: "f-deep", options: [],
				entries: [{ form_id: "f-deep", form_value_id: "v-deep", parent_form_value_id: "v-new", label: "Befunde : 2026-10-13 09:00", active: true, subforms: [] }],
			},
		]);
		expect(empty).toEqual({ form_id: "f-empty", form_value_id: undefined, parent_form_value_id: undefined, form_position: 2, label: "Formular f-empty", active: true, subforms: [{ field_id: "sub2", label: "Medikamente", child_form_id: "f-med", options: [], entries: [] }] });
	});

	it("labels the entries from their field values when the field asks for it", async () => {
		const labelled = { ...forms, "f-main": withFields(formMeta("f-main", 1, { form_value_id: "v-main" }), labelledField) };
		const tree = await buildProcessTree({ template: false, pid: "p-1" }, requestsFrom({ process, forms: labelled, entries }));
		expect(tree.forms[0]!.subforms[0]!.entries.map((entry) => entry.label)).toEqual(["Diabetes", "Asthma"]);
		expect(tree.forms[0]!.subforms[0]!.options).toEqual([labelOption]);
	});

	it("keeps an entry the backend does not deliver, with the default label and without subforms", async () => {
		const tree = await buildProcessTree({ template: false, pid: "p-1" }, requestsFrom({ process, forms, entries: { ...entries, "v-old": undefined } }));
		expect(tree.forms[0]!.subforms[0]!.entries[1]).toEqual({ form_id: "f-child", form_value_id: "v-old", parent_form_value_id: "v-main", label: "Vorerkrankungen : 2026-01-01 08:00", active: true, subforms: [] });
	});

	it("fails when one request fails", async () => {
		const requests = requestsFrom({ process, forms, entries });
		requests.entry.mockRejectedValueOnce(new Error("backend down"));
		await expect(buildProcessTree({ template: false, pid: "p-1" }, requests)).rejects.toThrow("backend down");
	});
});

describe("buildProcessTree uses the main form as the process lists it", () => {
	it("takes the form_value_id from the list when the form answer lacks it", async () => {
		const process: ProcessWithForms = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, changed_at: "", created_at: "", forms: [formMeta("f-1", 1, { form_value_id: "v-1" })] };
		const tree = await buildProcessTree({ template: false, pid: "p-1" }, requestsFrom({ process, forms: { "f-1": form() } }));
		expect(tree.forms[0]!.form_value_id).toBe("v-1");
	});
});
