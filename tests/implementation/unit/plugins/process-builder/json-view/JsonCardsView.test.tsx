import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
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

	it("shows in the raw data only the element itself, with a note in place of what is below, and copies the element with everything below", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal("navigator", { clipboard: { writeText } });
		const data = request();
		await renderWithBuilderTexts(<JsonCardsView request={data} />);
		const lines = (anchor: string) => [...screen.getByTestId(ids.jsonRaw(anchor)).querySelectorAll("[data-line]")].map((line) => line.textContent);

		// a field with a subform
		const subformField = data[0].forms[0].form_fields[1];
		expect(subformField.field_id).toBe("s1");
		fireEvent.click(screen.getByTestId(ids.jsonRawToggle(anchorOf.field("s1"))));
		expect(lines("field:s1").join("\n")).toContain('"field_id": "s1"');
		expect(lines("field:s1").join("\n")).not.toContain("x1");
		expect(lines("field:s1")).toContainEqual('  "child_forms": [ … 1 subform ]');
		fireEvent.click(screen.getByTestId(ids.jsonRawCopy(anchorOf.field("s1"))));
		expect(writeText).toHaveBeenLastCalledWith(elementJson(subformField)); // all of it

		// a form with its fields
		fireEvent.click(screen.getByTestId(ids.jsonRawToggle(anchorOf.form("A"))));
		expect(lines("form:A").join("\n")).toContain('"form_id": "A"');
		expect(lines("form:A")).toContainEqual('  "form_fields": [ … 3 fields ]');
		expect(lines("form:A").join("\n")).not.toContain("a1");
		fireEvent.click(screen.getByTestId(ids.jsonRawCopy(anchorOf.form("A"))));
		expect(writeText).toHaveBeenLastCalledWith(elementJson(data[0].forms[0]));
		vi.unstubAllGlobals();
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

	it("marks main forms apart from subforms", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		expect(card("form:A").getAttribute("data-root")).toBe("true");
		expect(card("form:B").getAttribute("data-root")).toBe("true");
		expect(card("form:S1").getAttribute("data-root")).toBeNull();
	});

	it("closes a form to its head, with its subforms, and opens it again", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		const toggle = () => screen.getByTestId(ids.jsonFormToggle("form:A"));
		expect(toggle().getAttribute("aria-expanded")).toBe("true");

		fireEvent.click(toggle());

		expect(toggle().getAttribute("aria-expanded")).toBe("false");
		expect(maybeCard("field:a1")).toBeNull();
		expect(maybeCard("form:S1")).toBeNull();
		expect(card("form:A")).toBeTruthy();
		expect(card("form:B")).toBeTruthy();
		fireEvent.click(toggle());
		expect(card("field:a1")).toBeTruthy();
		expect(card("form:S1")).toBeTruthy();
	});

	it("keeps the details of a form when it is closed and opened", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		fireEvent.click(screen.getByTestId(ids.jsonDetailsToggle("form:A")));

		fireEvent.click(screen.getByTestId(ids.jsonFormToggle("form:A")));
		expect(screen.getByTestId(ids.jsonDetails("form:A"))).toBeTruthy(); // the head keeps its details while the form is closed
		fireEvent.click(screen.getByTestId(ids.jsonFormToggle("form:A")));
		expect(screen.getByTestId(ids.jsonDetails("form:A"))).toBeTruthy();
	});

	it("opens all details with one toggle and closes them with the next", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		const toggle = () => screen.getByTestId(ids.jsonDetailsAll);
		expect(toggle().textContent).toBe("Open all details");

		fireEvent.click(toggle());
		for (const anchor of ["form:A", "field:a1", "field:s1", "form:S1", "field:x1", "form:B"]) expect(screen.getByTestId(ids.jsonDetails(anchor))).toBeTruthy();
		expect(toggle().textContent).toBe("Close all details");

		fireEvent.click(toggle());
		expect(screen.queryByTestId(ids.jsonDetails("field:a1"))).toBeNull();
		expect(toggle().textContent).toBe("Open all details");
	});

	it("opens all details when only some are open", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		fireEvent.click(screen.getByTestId(ids.jsonDetailsToggle("field:a1")));

		fireEvent.click(screen.getByTestId(ids.jsonDetailsAll));

		expect(screen.getByTestId(ids.jsonDetails("form:A"))).toBeTruthy();
	});

	it("closes all forms with one toggle and opens them with the next; one closed form makes it open all", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		const toggle = () => screen.getByTestId(ids.jsonFormsAll);
		expect(toggle().textContent).toBe("Close all forms");

		fireEvent.click(toggle());
		expect(maybeCard("field:a1")).toBeNull();
		expect(maybeCard("form:S1")).toBeNull();
		expect(toggle().textContent).toBe("Open all forms");
		fireEvent.click(toggle());
		expect(card("field:a1")).toBeTruthy();

		fireEvent.click(screen.getByTestId(ids.jsonFormToggle("form:S1")));
		expect(toggle().textContent).toBe("Open all forms");
		fireEvent.click(toggle());
		expect(card("field:x1")).toBeTruthy();
	});

	it("shows the marks „required“ and „unique“ in the head of a field card", async () => {
		const data = templateToRequest({ process_id: "p", process_name: "S", forms: [form("A", "Basis", 0, [field("a1", "Alter", 0, { field_options: [{ id: "o1", option: "required_field", active: true }, { id: "o2", option: "unique_fieldvalue", active: true }] }), field("a2", "Name", 1)])] }, "|$|");
		await renderWithBuilderTexts(<JsonCardsView request={data} />);

		expect(screen.getByTestId(ids.jsonBadge("field:a1", "required"))).toBeTruthy();
		expect(screen.getByTestId(ids.jsonBadge("field:a1", "unique"))).toBeTruthy();
		expect(screen.queryByTestId(ids.jsonBadge("field:a2", "required"))).toBeNull();
	});

	it("copies the JSON of an element from the head of its card, with a short note", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal("navigator", { clipboard: { writeText } });
		const data = request();
		await renderWithBuilderTexts(<JsonCardsView request={data} />);

		fireEvent.click(screen.getByTestId(ids.jsonCardCopy("field:a1")));

		expect(writeText).toHaveBeenCalledWith(elementJson(data[0].forms[0].form_fields[0]));
		expect(await screen.findByText("Copied")).toBeTruthy();
		vi.unstubAllGlobals();
	});

	it("has no copy button in a head without a clipboard", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		expect(screen.queryByTestId(ids.jsonCardCopy("field:a1"))).toBeNull();
	});

	const search = (text: string) => fireEvent.change(screen.getByTestId(ids.jsonSearch), { target: { value: text } });

	it("filters the cards by label, name and id, and keeps the forms around a hit", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		search("name"); // the label of x1

		expect(card("field:x1")).toBeTruthy();
		expect(card("form:S1")).toBeTruthy();
		expect(card("field:s1")).toBeTruthy();
		expect(card("form:A")).toBeTruthy();
		expect(maybeCard("field:a1")).toBeNull();
		expect(maybeCard("form:B")).toBeNull();
		expect(screen.getByTestId(ids.jsonSearchCount).textContent).toBe("1 hits");
		search("ALTER");
		expect(card("field:a1")).toBeTruthy();
		search("a1"); // the id
		expect(card("field:a1")).toBeTruthy();
	});

	it("leaves the navigation with the forms that stay, and clears the search", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		search("name");
		expect(screen.queryByTestId(ids.jsonNavItem("form:B"))).toBeNull();
		expect(screen.getByTestId(ids.jsonNavItem("form:S1"))).toBeTruthy();

		fireEvent.click(screen.getByTestId(ids.jsonSearchClear));
		expect((screen.getByTestId(ids.jsonSearch) as HTMLInputElement).value).toBe("");
		expect(screen.getByTestId(ids.jsonNavItem("form:B"))).toBeTruthy();
		expect(card("field:a1")).toBeTruthy();
	});

	it("opens closed forms that hold a hit while searching, and closes them again after", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		fireEvent.click(screen.getByTestId(ids.jsonFormToggle("form:A")));
		expect(maybeCard("field:x1")).toBeNull();

		search("name");
		expect(card("field:x1")).toBeTruthy();

		fireEvent.click(screen.getByTestId(ids.jsonSearchClear));
		expect(maybeCard("field:a1")).toBeNull();
	});

	it("says so when nothing matches", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);

		search("gibtesnicht");

		expect(screen.getByTestId(ids.jsonNoHits)).toBeTruthy();
		expect(screen.getByTestId(ids.jsonSearchCount).textContent).toBe("0 hits");
	});

	it("opens the closed forms around a form that is chosen in the navigation", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		fireEvent.click(screen.getByTestId(ids.jsonFormToggle("form:A")));
		expect(maybeCard("form:S1")).toBeNull();

		fireEvent.click(screen.getByTestId(ids.jsonNavItem("form:S1")));

		expect(card("form:S1")).toBeTruthy();
		expect(screen.getByTestId(ids.jsonFormToggle("form:A")).getAttribute("aria-expanded")).toBe("true");
	});

	it("marks in the navigation the form that is at the top of the list while scrolling", async () => {
		await renderWithBuilderTexts(<JsonCardsView request={request()} />);
		const selected = (anchor: string) => screen.getByTestId(ids.jsonNavItem(anchor)).closest("[role='treeitem']")!.getAttribute("aria-selected");
		expect(selected("form:B")).not.toBe("true");

		// In jsdom nothing has a position, so the last form counts as the one at the top.
		fireEvent.scroll(screen.getByTestId(ids.jsonCard("form:A")).parentElement!);

		await waitFor(() => expect(selected("form:B")).toBe("true"));
	});
});
