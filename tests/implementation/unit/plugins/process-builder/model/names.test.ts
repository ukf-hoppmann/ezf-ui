import { describe, expect, it } from "vitest";
import { buildNames } from "../../../../../../src/plugins/process-builder/model/names";
import { allForms, findField, findForm } from "../../../../../../src/plugins/process-builder/model/query";
import { sample } from "./fixture";

const SEP = "|$|";

describe("buildNames", () => {
	it("builds the name of a main form from the name of the template and its label", () => {
		expect(findForm(buildNames(sample(), SEP), "A")!.form_name).toBe("P|$|A");
	});

	it("builds the name of a field from its form and its label", () => {
		expect(findField(buildNames(sample(), SEP), "a1")!.field_name).toBe("P|$|A|$|a1");
	});

	it("names a subform after its field with the suffix _child_form and its fields below it", () => {
		const result = buildNames(sample(), SEP);

		expect(findField(result, "s1")!.field_name).toBe("P|$|A|$|s1");
		expect(findForm(result, "S1")!.form_name).toBe("P|$|A|$|s1_child_form");
		expect(findField(result, "x1")!.field_name).toBe("P|$|A|$|s1_child_form|$|x1");
		expect(findForm(result, "D1")!.form_name).toBe("P|$|A|$|s1_child_form|$|d1_child_form");
		expect(findField(result, "y1")!.field_name).toBe("P|$|A|$|s1_child_form|$|d1_child_form|$|y1");
	});

	it("labels a subform like its field", () => {
		expect(findForm(buildNames(sample(), SEP), "D1")!.form_label).toBe("d1");
	});

	it("uses the given separator", () => {
		expect(findField(buildNames(sample(), "/"), "a1")!.field_name).toBe("P/A/a1");
	});

	it("names inactive elements as well", () => {
		const template = sample();
		template.forms[1]!.active = false;

		expect(findField(buildNames(template, SEP), "b1")!.field_name).toBe("P|$|B|$|b1");
	});

	it("renames after a label change: names always follow the current labels", () => {
		const template = buildNames(sample(), SEP);
		template.process_name = "Q";

		expect(findForm(buildNames(template, SEP), "A")!.form_name).toBe("Q|$|A");
	});

	it("gives every form and field of a nested template its own name", () => {
		const names = [
			...allForms(buildNames(sample(), SEP)).flatMap((form) => [form.form_name, ...form.form_fields.map((f) => f.field_name)]),
		];

		expect(new Set(names).size).toBe(names.length);
	});

	it("does not change its input", () => {
		const template = sample();
		const snapshot = structuredClone(template);

		buildNames(template, SEP);

		expect(template).toEqual(snapshot);
	});
});
