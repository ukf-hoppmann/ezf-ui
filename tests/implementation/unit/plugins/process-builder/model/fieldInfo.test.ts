import { describe, expect, it } from "vitest";
import { setBoolPreset, setChildLabelFields, setFieldOption } from "../../../../../../src/plugins/process-builder/model/edit";
import { boolPresetOf, childLabelPreview, chosenLabelFields, fieldBadges, isOptionOn } from "../../../../../../src/plugins/process-builder/model/fieldInfo";
import { findField } from "../../../../../../src/plugins/process-builder/model/query";
import { field, sample, subformField } from "./fixture";

const of = (template: ReturnType<typeof sample>, id: string) => findField(template, id)!;

describe("isOptionOn", () => {
	it("is false without the option, true while it is active, false once it is switched off", () => {
		expect(isOptionOn(of(sample(), "a1"), "required_field")).toBe(false);

		const on = setFieldOption(sample(), "a1", "required_field", true);
		expect(isOptionOn(of(on, "a1"), "required_field")).toBe(true);
		expect(isOptionOn(of(setFieldOption(on, "a1", "required_field", false), "a1"), "required_field")).toBe(false);
	});
});

describe("boolPresetOf", () => {
	it.each(["yes", "no", "none"] as const)("reads the preset %s back", (preset) => {
		expect(boolPresetOf(of(setBoolPreset(sample(), "a1", preset), "a1"))).toBe(preset);
	});

	it("is none without any option", () => {
		expect(boolPresetOf(field("x", "x", 0))).toBe("none");
	});
});

describe("the label of an entry", () => {
	function withChoice(ids: string[]) {
		return setChildLabelFields(sample(), "s1", ids);
	}

	it("lists the chosen fields, none without the option or after it was switched off", () => {
		expect(chosenLabelFields(of(sample(), "s1"))).toEqual([]);
		expect(chosenLabelFields(of(withChoice(["x1", "d1"]), "s1"))).toEqual(["x1", "d1"]);
		expect(chosenLabelFields(of(withChoice([]), "s1"))).toEqual([]);
	});

	it("shows the labels of the chosen fields in the order of the fields of the subform, joined with ' - '", () => {
		expect(childLabelPreview(of(withChoice(["d1", "x1"]), "s1"))).toBe("x1 - d1");
	});

	it("leaves out chosen fields that were removed from the subform", () => {
		const template = withChoice(["x1", "d1"]);
		template.forms[0]!.form_fields[2]!.child_forms[0]!.form_fields[1]!.active = false;

		expect(childLabelPreview(of(template, "s1"))).toBe("x1");
	});

	it("is empty without a choice or a subform", () => {
		expect(childLabelPreview(of(sample(), "s1"))).toBe("");
		expect(childLabelPreview(field("x", "x", 0))).toBe("");
		expect(childLabelPreview(subformField("q", "q", 0, "Q"))).toBe("");
	});
});

describe("fieldBadges", () => {
	it("names the short infos of a field in a fixed order", () => {
		expect(fieldBadges(of(sample(), "a1"))).toEqual([]);

		const both = setFieldOption(setFieldOption(sample(), "a1", "unique_fieldvalue", true), "a1", "required_field", true);
		expect(fieldBadges(of(both, "a1"))).toEqual(["required", "unique"]);
	});

	it("names single entry for a subform field", () => {
		const template = setFieldOption(sample(), "s1", "single_child_formvalue", true);

		expect(fieldBadges(of(template, "s1"))).toEqual(["singleEntry"]);
	});

	it("does not show unique for a subform field, which has no such setting", () => {
		const template = setFieldOption(sample(), "s1", "unique_fieldvalue", true);

		expect(fieldBadges(of(template, "s1"))).toEqual([]);
	});
});
