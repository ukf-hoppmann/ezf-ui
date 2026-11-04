import { describe, expect, it } from "vitest";
import { removeField, removeForm, setFieldLabel, renameMainForm } from "../../../../../../src/plugins/process-builder/model/edit";
import { buildFormTree, markedForms, resolveSelectedForm } from "../../../../../../src/plugins/process-builder/model/formTree";
import { validateTemplate } from "../../../../../../src/plugins/process-builder/model/validate";
import { field, form, sample, subformField } from "./fixture";

describe("buildFormTree", () => {
	it("lists the main forms by position, below each the subforms of its subform fields, at any depth", () => {
		expect(buildFormTree(sample())).toEqual([
			{
				id: "A",
				label: "A",
				kind: "form",
				children: [{ id: "S1", label: "s1", kind: "subform", fieldId: "s1", children: [{ id: "D1", label: "d1", kind: "subform", fieldId: "d1", children: [] }] }],
			},
			{ id: "B", label: "B", kind: "form", children: [] },
		]);
	});

	it("names a subform like its field", () => {
		const renamed = setFieldLabel(sample(), "s1", "Medikation");

		expect(buildFormTree(renamed)[0]!.children[0]!.label).toBe("Medikation");
	});

	it("leaves out removed main forms and removed subform fields with their subforms", () => {
		const template = removeField(removeForm(sample(), "B"), "s1");

		expect(buildFormTree(template)).toEqual([{ id: "A", label: "A", kind: "form", children: [] }]);
	});

	it("orders main forms by position and subforms by the order of their fields", () => {
		const template = {
			process_id: "p",
			process_name: "P",
			forms: [
				form("Z", "Z", 5, [subformField("s2", "second", 4, "S2"), subformField("s1", "first", 1, "S1"), field("x", "x", 0)]),
				form("Y", "Y", 2),
			],
		};

		const tree = buildFormTree(template);

		expect(tree.map((node) => node.id)).toEqual(["Y", "Z"]);
		expect(tree[1]!.children.map((node) => node.id)).toEqual(["S1", "S2"]);
	});

	it("has no nodes for a template without forms", () => {
		expect(buildFormTree({ process_id: "p", process_name: "P", forms: [] })).toEqual([]);
	});
});

describe("resolveSelectedForm", () => {
	it("takes the form from the address when it is in the tree, a subform too", () => {
		expect(resolveSelectedForm(sample(), "B")).toBe("B");
		expect(resolveSelectedForm(sample(), "D1")).toBe("D1");
	});

	it("falls back to the first main form for a missing, unknown, or removed form", () => {
		expect(resolveSelectedForm(sample(), undefined)).toBe("A");
		expect(resolveSelectedForm(sample(), "nope")).toBe("A");
		expect(resolveSelectedForm(removeForm(sample(), "B"), "B")).toBe("A");
		expect(resolveSelectedForm(removeField(sample(), "s1"), "S1")).toBe("A");
	});

	it("is undefined without any active main form", () => {
		expect(resolveSelectedForm(removeForm(removeForm(sample(), "A"), "B"), "A")).toBeUndefined();
	});
});

describe("markedForms", () => {
	it("marks nothing without problems", () => {
		expect(markedForms(sample(), [])).toEqual(new Set());
	});

	it("marks a main form with a problem of its own", () => {
		const problems = validateTemplate(renameMainForm(sample(), "B", ""), "|$|");

		expect(markedForms(sample(), problems)).toEqual(new Set(["B"]));
	});

	it("marks the subform of a subform field with a problem, the form that holds the field, and its parents", () => {
		const template = setFieldLabel(sample(), "d1", "");
		const problems = validateTemplate(template, "|$|");

		expect(markedForms(template, problems)).toEqual(new Set(["D1", "S1", "A"]));
	});

	it("marks the form that holds a field with a problem", () => {
		const template = setFieldLabel(sample(), "b1", "");

		expect(markedForms(template, validateTemplate(template, "|$|"))).toEqual(new Set(["B"]));
	});

	it("marks the parents of a marked form so that a collapsed tree still shows it", () => {
		const template = setFieldLabel(sample(), "y1", "");

		expect(markedForms(template, validateTemplate(template, "|$|"))).toEqual(new Set(["D1", "S1", "A"]));
	});

	it("ignores the problem of the template name", () => {
		const problems = [{ id: "p", element: "template" as const, reason: "empty" as const }];

		expect(markedForms(sample(), problems)).toEqual(new Set());
	});
});
