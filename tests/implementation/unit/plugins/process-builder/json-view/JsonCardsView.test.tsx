import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JsonCardsView } from "../../../../../../src/plugins/process-builder/json-view/JsonCardsView";
import { anchorOf, elementJson } from "../../../../../../src/plugins/process-builder/json-view/model";
import { processBuilderTestIds as ids } from "../../../../../../src/plugins/process-builder/testIds";
import { templateToRequest } from "../../../../../../src/plugins/process-builder/model/wire";
import type { Template } from "../../../../../../src/plugins/process-builder/model/types";
import { renderWithBuilderTexts } from "../../../../../helpers/renderWithBuilderTexts";
import { field, form, subformField } from "../model/fixture";

function template(): Template {
	return {
		process_id: "p",
		process_name: "Studie",
		forms: [
			form("A", "Basis", 0, [field("a1", "Alter", 0, { field_type: "integer", field_regex_restriction: "^\\d+$" }), field("a2", "Weg", 1, { active: false }), subformField("s1", "Med", 2, "S1", [field("x1", "Name", 0)])]),
			form("B", "Zweite", 1, [], { active: false }),
		],
	};
}
const request = () => templateToRequest(template(), "|$|");
const card = (anchor: string) => screen.getByTestId(ids.jsonCard(anchor));
const maybeCard = (anchor: string) => screen.queryByTestId(ids.jsonCard(anchor));

describe("JsonCardsView", () => {
	const scrollTo = vi.fn();
	beforeEach(() => {
		scrollTo.mockReset();
		Element.prototype.scrollTo = scrollTo as never;
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	it("shows one card per form and field, a subform under its field", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		for (const anchor of ["form:A", "field:a1", "field:s1", "form:S1", "field:x1", "form:B", "field:a2"]) expect(card(anchor)).toBeTruthy();
		expect(within(card("field:s1")).getByTestId(ids.jsonCard("form:S1"))).toBeTruthy();
		expect(within(card("form:A")).getByText("Basis")).toBeTruthy();
		expect(within(card("form:A")).getByText("Studie|$|Basis")).toBeTruthy();
		expect(within(card("field:a1")).getByText("integer")).toBeTruthy();
	});

	it("marks removed elements and hides them with „Entfernte anzeigen“", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		expect(card("field:a2").getAttribute("data-removed")).toBe("true");
		expect(within(card("field:a2")).getByText("removed")).toBeTruthy();
		expect(within(card("form:B")).getByText("removed")).toBeTruthy();
		expect(card("field:a1").getAttribute("data-removed")).toBeNull();

		fireEvent.click(screen.getByTestId(ids.jsonShowRemoved));
		expect(maybeCard("field:a2")).toBeNull();
		expect(maybeCard("form:B")).toBeNull();
		expect(card("field:a1")).toBeTruthy();
		fireEvent.click(screen.getByTestId(ids.jsonShowRemoved));
		expect(card("field:a2")).toBeTruthy();
	});

	it("shows in the details only attributes that are not empty", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		expect(screen.queryByTestId(ids.jsonDetails("field:a1"))).toBeNull();

		fireEvent.click(screen.getByTestId(ids.jsonDetailsToggle("field:a1")));
		const details = screen.getByTestId(ids.jsonDetails("field:a1"));
		expect(within(details).getByText("field_regex_restriction")).toBeTruthy();
		expect(within(details).getByText("^\\d+$")).toBeTruthy();
		expect(within(details).queryByText("field_options")).toBeNull(); // empty list
		expect(within(details).queryByText("child_forms")).toBeNull();
		expect(screen.getByTestId(ids.jsonDetailsToggle("field:a1")).getAttribute("aria-expanded")).toBe("true");

		fireEvent.click(screen.getByTestId(ids.jsonDetailsToggle("field:a1")));
		expect(screen.queryByTestId(ids.jsonDetails("field:a1"))).toBeNull();
	});

	it("shows the raw data of an element as its JSON and copies them", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal("navigator", { clipboard: { writeText } });
		const data = request();
		await renderWithBuilderTexts(<JsonCardsView request={data} />);
		const element = data[0].forms[0].form_fields[1]; // the subform field s1 (the active ones come first)
		expect(element.field_id).toBe("s1");

		fireEvent.click(screen.getByTestId(ids.jsonRawToggle(anchorOf.field("s1"))));
		const raw = screen.getByTestId(ids.jsonRaw(anchorOf.field("s1")));
		expect([...raw.querySelectorAll("[data-line]")].map((line) => line.textContent).join("\n")).toBe(elementJson(element));
		fireEvent.click(screen.getByTestId(ids.jsonRawCopy(anchorOf.field("s1"))));
		expect(writeText).toHaveBeenCalledWith(elementJson(element));
		vi.unstubAllGlobals();
	});

	it("opens and closes all details at once", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		fireEvent.click(screen.getByTestId(ids.jsonExpandAll));
		for (const anchor of ["form:A", "field:a1", "field:s1", "form:S1", "field:x1"]) expect(screen.getByTestId(ids.jsonDetails(anchor))).toBeTruthy();
		fireEvent.click(screen.getByTestId(ids.jsonCollapseAll));
		expect(screen.queryByTestId(ids.jsonDetails("field:a1"))).toBeNull();
	});

	it("has a navigation tree of the forms, subforms nested, that scrolls the cards to a form", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		const nav = screen.getByTestId(ids.jsonNav);

		for (const anchor of ["form:A", "form:S1", "form:B"]) expect(within(nav).getByTestId(ids.jsonNavItem(anchor))).toBeTruthy();
		expect(within(nav).queryByTestId(ids.jsonNavItem("field:a1"))).toBeNull(); // forms only
		expect(within(nav).getByText("Basis")).toBeTruthy();

		fireEvent.click(screen.getByTestId(ids.jsonNavItem("form:S1")));
		expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
		fireEvent.click(screen.getByTestId(ids.jsonNavItem("form:S1")));
		expect(scrollTo).toHaveBeenCalledTimes(2); // a second click jumps again
	});

	it("leaves removed forms out of the navigation when they are hidden", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		expect(screen.getByTestId(ids.jsonNavItem("form:B"))).toBeTruthy();

		fireEvent.click(screen.getByTestId(ids.jsonShowRemoved));

		expect(screen.queryByTestId(ids.jsonNavItem("form:B"))).toBeNull();
	});
});
