import { describe, expect, it } from "vitest";
import { allOpen, ancestorForms, elementAnchors, formAnchors, searchCards, toggleAll } from "../../../../../../src/plugins/process-builder/json-view/cardsState";
import { templateToRequest } from "../../../../../../src/plugins/process-builder/model/wire";
import type { Template } from "../../../../../../src/plugins/process-builder/model/types";
import { field, form, subformField } from "../model/fixture";

function template(): Template {
	return {
		process_id: "p",
		process_name: "Studie",
		forms: [
			form("A", "Basis", 0, [field("a1", "Alter", 0), field("a2", "Gewicht", 1, { active: false }), subformField("s1", "Medikation", 2, "S1", [field("x1", "Wirkstoff", 0), subformField("d1", "Dosis", 1, "D1", [field("y1", "Einheit", 0)])])]),
			form("B", "Zweite", 1, [field("b1", "Notiz", 0)]),
		],
	};
}
const forms = () => templateToRequest(template(), "|$|")[0].forms;

describe("anchor lists", () => {
	it("lists the anchors of all forms, and of all forms and fields, in document order", () => {
		expect(formAnchors(forms())).toEqual(["form:A", "form:S1", "form:D1", "form:B"]);
		expect(elementAnchors(forms())).toEqual(["form:A", "field:a1", "field:s1", "form:S1", "field:x1", "field:d1", "form:D1", "field:y1", "field:a2", "form:B", "field:b1"]);
	});

	it("gives the forms around an anchor, outermost first", () => {
		expect(ancestorForms(forms(), "field:y1")).toEqual(["form:A", "form:S1", "form:D1"]);
		expect(ancestorForms(forms(), "form:S1")).toEqual(["form:A"]);
		expect(ancestorForms(forms(), "form:A")).toEqual([]);
		expect(ancestorForms(forms(), "field:b1")).toEqual(["form:B"]);
		expect(ancestorForms(forms(), "field:none")).toEqual([]);
	});
});

describe("toggleAll", () => {
	const all = ["a", "b", "c"];

	it("opens all when not all are open, and closes all when all are open", () => {
		expect([...toggleAll(all, new Set())]).toEqual(all);
		expect([...toggleAll(all, new Set(["a"]))]).toEqual(all);
		expect([...toggleAll(all, new Set(all))]).toEqual([]);
	});

	it("says whether all are open", () => {
		expect(allOpen(all, new Set(all))).toBe(true);
		expect(allOpen(all, new Set(["a", "b"]))).toBe(false);
		expect(allOpen([], new Set())).toBe(false);
	});
});

describe("searchCards", () => {
	it("gives nothing for an empty or blank query", () => {
		expect(searchCards(forms(), "", true)).toBeUndefined();
		expect(searchCards(forms(), "   ", true)).toBeUndefined();
	});

	it("matches label, name and id without regard to case", () => {
		expect(searchCards(forms(), "alter", true)!.matches).toBe(1); // label
		expect(searchCards(forms(), "a1", true)!.visible.has("field:a1")).toBe(true); // id
		expect(searchCards(forms(), "Studie|$|Basis|$|Alter", true)!.visible.has("field:a1")).toBe(true); // name
	});

	it("keeps the forms around a hit and opens them", () => {
		const result = searchCards(forms(), "Einheit", true)!;
		expect(result.matches).toBe(1);
		expect([...result.visible].sort()).toEqual(["field:d1", "field:s1", "field:y1", "form:A", "form:D1", "form:S1"].sort());
		expect([...result.openForms].sort()).toEqual(["form:A", "form:D1", "form:S1"].sort());
		expect(result.visible.has("form:B")).toBe(false);
	});

	it("shows everything under a form or field that matches itself", () => {
		const result = searchCards(forms(), "Medikation", true)!;
		for (const anchor of ["form:A", "field:s1", "form:S1", "field:x1", "field:d1", "form:D1", "field:y1"]) expect(result.visible.has(anchor)).toBe(true);
		expect(result.visible.has("field:a1")).toBe(false);
	});

	it("leaves out removed elements when they are hidden", () => {
		expect(searchCards(forms(), "Gewicht", true)!.matches).toBe(1);
		expect(searchCards(forms(), "Gewicht", false)!.matches).toBe(0);
	});

	it("gives an empty result for a query that matches nothing", () => {
		const result = searchCards(forms(), "gibtesnicht", true)!;
		expect(result.matches).toBe(0);
		expect(result.visible.size).toBe(0);
	});
});
