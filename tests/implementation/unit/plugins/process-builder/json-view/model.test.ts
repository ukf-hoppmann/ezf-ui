import { describe, expect, it } from "vitest";
import { anchorOf, buildJsonView, buildLines, elementJson, type JsonLine } from "../../../../../../src/plugins/process-builder/json-view/model";
import { templateToRequest } from "../../../../../../src/plugins/process-builder/model/wire";
import { field, form, subformField } from "../model/fixture";
import type { Template } from "../../../../../../src/plugins/process-builder/model/types";

const SEP = "|$|";

/** One form with two fields (one removed with a regex), a subform field, and a removed second form. */
function template(): Template {
	return {
		process_id: "p",
		process_name: 'Stu"die',
		forms: [
			form("A", "Basis", 0, [field("a1", "Alter", 0, { field_regex_restriction: "^\\d+\\\\$" }), field("a2", "Weg", 1, { active: false }), subformField("s1", "Med", 2, "S1", [field("x1", "Name", 0), field("x2", "Alt", 1, { active: false })])]),
			form("B", "Zweite", 1, [], { active: false }),
		],
	};
}

const rebuilt = (lines: JsonLine[]) => lines.map((line) => "  ".repeat(line.indent) + line.tokens.map((token) => token.text).join("")).join("\n");

describe("buildJsonView", () => {
	const request = templateToRequest(template(), SEP);
	const view = buildJsonView(request);

	it("has the text of JSON.stringify with two spaces", () => {
		expect(view.text).toBe(JSON.stringify(request, null, 2));
	});

	it("gives lines that put together are the text (special characters stay valid JSON)", () => {
		expect(rebuilt(view.lines)).toBe(view.text);
		expect(JSON.parse(view.text)).toEqual(JSON.parse(JSON.stringify(request)));
	});

	it("puts an anchor on the opening line of each form and field, also in a subform, with the closing line in end", () => {
		const anchors = view.lines.flatMap((line, index) => (line.anchor ? [{ index, line }] : []));
		expect(anchors.map(({ line }) => line.anchor)).toEqual(["form:A", "field:a1", "field:s1", "form:S1", "field:x1", "field:x2", "field:a2", "form:B"]);
		for (const { index, line } of anchors) {
			expect(line.end).toBeGreaterThan(index);
			const closing = view.lines[line.end!];
			expect(closing.indent).toBe(line.indent);
			expect(closing.tokens[0].text).toBe("}");
		}
		const formA = view.lines.find((line) => line.anchor === "form:A")!;
		// Saving puts the removed fields after the active ones, so a2 is last.
		const lastField = view.lines.find((line) => line.anchor === "field:a2")!;
		expect(formA.end).toBeGreaterThan(lastField.end!);
	});

	it("names the anchors with anchorOf", () => {
		expect(anchorOf.form("A")).toBe("form:A");
		expect(anchorOf.field("a1")).toBe("field:a1");
	});

	it("tokenizes keys, strings, numbers, booleans, null and brackets", () => {
		const kinds = (needle: string) => view.lines.find((line) => line.tokens.some((token) => token.kind === "key" && token.text === `"${needle}"`))!.tokens.map((token) => token.kind);
		expect(kinds("field_label").slice(0, 3)).toEqual(["key", "punct", "string"]);
		expect(kinds("field_order").slice(0, 3)).toEqual(["key", "punct", "number"]);
		expect(kinds("active")).toContain("boolean");
		expect(kinds("field_value").slice(0, 3)).toEqual(["key", "punct", "null"]);
		expect(kinds("forms").map((kind) => kind)).toEqual(["key", "punct", "punct"]);
		expect(view.lines[0].tokens).toEqual([{ kind: "punct", text: "[" }]);
	});

	it("counts forms and fields on all levels and the removed ones", () => {
		expect(view.counts).toEqual({ forms: 3, fields: 5, removed: 3 });
	});

	it("shows what templateToRequest gives for an empty template", () => {
		const empty = buildJsonView(templateToRequest({ process_id: "n", process_name: "", forms: [] }, SEP));
		expect(empty.counts).toEqual({ forms: 0, fields: 0, removed: 0 });
		expect(rebuilt(empty.lines)).toBe(empty.text);
	});
});

describe("elementJson and buildLines", () => {
	it("gives the JSON of one element with its subform", () => {
		const element = templateToRequest(template(), SEP)[0].forms[0].form_fields[2];
		expect(elementJson(element)).toBe(JSON.stringify(element, null, 2));
		expect(rebuilt(buildLines(element))).toBe(elementJson(element));
	});
});

describe("buildLines with a note in place of a list", () => {
	it("puts the note as one line with its own kind and leaves the rest as it is", () => {
		const element = { a: 1, list: [1, 2, 3], b: "x" };
		const lines = buildLines(element, (key, value) => (key === "list" && Array.isArray(value) ? `[ … ${value.length} ]` : undefined));

		expect(rebuilt(lines)).toBe(['{', '  "a": 1,', '  "list": [ … 3 ],', '  "b": "x"', '}'].join("\n"));
		expect(lines[2].tokens).toEqual([
			{ kind: "key", text: '"list"' },
			{ kind: "punct", text: ": " },
			{ kind: "note", text: "[ … 3 ]" },
			{ kind: "punct", text: "," },
		]);
	});

	it("keeps the anchors of the lines", () => {
		const lines = buildLines({ form_id: "F", form_fields: [] }, () => undefined);
		expect(lines[0].anchor).toBe("form:F");
	});
});
