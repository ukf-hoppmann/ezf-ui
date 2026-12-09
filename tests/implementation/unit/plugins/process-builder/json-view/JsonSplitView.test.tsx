import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JsonSplitView } from "../../../../../../src/plugins/process-builder/json-view/JsonSplitView";
import { buildJsonView } from "../../../../../../src/plugins/process-builder/json-view/model";
import { processBuilderTestIds as ids } from "../../../../../../src/plugins/process-builder/testIds";
import { templateToRequest } from "../../../../../../src/plugins/process-builder/model/wire";
import { renderWithBuilderTexts } from "../../../../../helpers/renderWithBuilderTexts";
import { field, form, subformField } from "../model/fixture";

const request = () =>
	templateToRequest({ process_id: "p", process_name: "Studie", forms: [form("A", "Basis", 0, [field("a1", "Alter", 0), field("a2", "Weg", 1, { active: false }), subformField("s1", "Med", 2, "S1", [field("x1", "Name", 0)])])] }, "|$|");

describe("JsonSplitView", () => {
	const scrollTo = vi.fn();
	beforeEach(() => {
		scrollTo.mockReset();
		Element.prototype.scrollTo = scrollTo as never;
	});
	afterEach(cleanup);

	async function open() {
		const data = request();
		await renderWithBuilderTexts(<JsonSplitView request={data} lines={buildJsonView(data).lines} />);
	}

	it("shows the structure on the left and the whole JSON on the right", async () => {
		await open();

		const tree = screen.getByTestId(ids.jsonTree);
		const text = screen.getByTestId(ids.jsonText);
		for (const anchor of ["form:A", "field:a1", "field:a2", "field:s1", "form:S1", "field:x1"]) expect(within(tree).getByTestId(ids.jsonCard(anchor))).toBeTruthy();
		expect(within(tree).getByTestId(ids.jsonCard("field:a2")).getAttribute("data-removed")).toBe("true");
		expect(within(tree).getAllByText("#0").length).toBeGreaterThan(0);
		expect(text.querySelectorAll("[data-line]").length).toBeGreaterThan(20);
		expect(text.querySelector("[data-anchor='field:x1']")).toBeTruthy();
	});

	it("marks a clicked card and its lines on the right and scrolls the right column there", async () => {
		await open();
		const tree = screen.getByTestId(ids.jsonTree);
		const text = screen.getByTestId(ids.jsonText);

		fireEvent.click(within(tree).getByTestId(ids.jsonCard("field:a1")));

		expect(within(tree).getByTestId(ids.jsonCard("field:a1")).getAttribute("data-active")).toBe("true");
		expect(within(tree).getByTestId(ids.jsonCard("form:A")).getAttribute("data-active")).toBeNull();
		const marked = [...text.querySelectorAll("[data-active='true']")];
		expect(marked.length).toBeGreaterThan(2);
		expect(marked[0].getAttribute("data-anchor")).toBe("field:a1");
		expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
	});

	it("clicks on an inner card choose that card, not the form around it", async () => {
		await open();
		const tree = screen.getByTestId(ids.jsonTree);

		fireEvent.click(within(tree).getByTestId(ids.jsonCard("field:x1")));

		expect(within(tree).getByTestId(ids.jsonCard("field:x1")).getAttribute("data-active")).toBe("true");
		expect(within(tree).getByTestId(ids.jsonCard("form:S1")).getAttribute("data-active")).toBeNull();
	});
});
