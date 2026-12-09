import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCopyFeedback } from "../../../../../../src/plugins/process-builder/json-view/copyFeedback";
import { buildJsonView } from "../../../../../../src/plugins/process-builder/json-view/model";
import { TemplateJsonView } from "../../../../../../src/plugins/process-builder/json-view/TemplateJsonView";
import { processBuilderTestIds as ids } from "../../../../../../src/plugins/process-builder/testIds";
import { templateToRequest } from "../../../../../../src/plugins/process-builder/model/wire";
import { renderWithBuilderTexts } from "../../../../../helpers/renderWithBuilderTexts";
import { field, form, subformField } from "../model/fixture";

const request = () =>
	templateToRequest({ process_id: "p", process_name: "Studie", forms: [form("A", "Basis", 0, [field("a1", "Alter", 0), subformField("s1", "Med", 1, "S1", [field("x1", "Name", 0)])])] }, "|$|");

async function open() {
	const data = request();
	await renderWithBuilderTexts(<TemplateJsonView view={buildJsonView(data)} request={data} feedback={createCopyFeedback()} />);
}
const pressed = (mode: string) => screen.getByTestId(ids.jsonViewMode(mode)).getAttribute("aria-pressed");

describe("TemplateJsonView: tabs", () => {
	const scrollTo = vi.fn();
	beforeEach(() => {
		scrollTo.mockReset();
		Element.prototype.scrollTo = scrollTo as never;
	});
	afterEach(cleanup);

	it("has the tabs „Karten“ and „JSON“, with „Karten“ chosen, and no tab „Baum + JSON“", async () => {
		await open();

		for (const mode of ["cards", "json"]) expect(screen.getByTestId(ids.jsonViewMode(mode))).toBeTruthy();
		expect(screen.queryByTestId(ids.jsonViewMode("split"))).toBeNull();
		expect(pressed("cards")).toBe("true");
		expect(screen.queryByTestId(ids.jsonOnly)).toBeNull();
	});

	it("shows only the whole JSON in the tab „JSON“, as selectable lines", async () => {
		await open();

		fireEvent.click(screen.getByTestId(ids.jsonViewMode("json")));

		expect(pressed("json")).toBe("true");
		const text = [...screen.getByTestId(ids.jsonOnly).querySelectorAll("[data-line]")].map((line) => line.textContent).join("\n");
		expect(text).toBe(JSON.stringify(request(), null, 2));
	});

	it("jumps from a card to its lines in the tab „JSON“ and marks them", async () => {
		await open();

		fireEvent.click(screen.getByTestId(ids.jsonJump("field:a1")));

		expect(pressed("json")).toBe("true");
		const marked = [...screen.getByTestId(ids.jsonOnly).querySelectorAll("[data-active='true']")];
		expect(marked.length).toBeGreaterThan(2);
		expect(marked[0].getAttribute("data-anchor")).toBe("field:a1");
		expect(scrollTo).toHaveBeenCalled();
	});

	it("moves the mark when another element is shown, and keeps the cards as they were left", async () => {
		await open();
		fireEvent.click(screen.getByTestId(ids.jsonDetailsToggle("field:a1")));
		fireEvent.click(screen.getByTestId(ids.jsonJump("field:a1")));

		fireEvent.click(screen.getByTestId(ids.jsonViewMode("cards")));
		expect(screen.getByTestId(ids.jsonDetails("field:a1"))).toBeTruthy();
		fireEvent.click(within(screen.getByTestId(ids.jsonCard("form:S1"))).getByTestId(ids.jsonJump("form:S1")));

		const marked = [...screen.getByTestId(ids.jsonOnly).querySelectorAll("[data-active='true']")];
		expect(marked[0].getAttribute("data-anchor")).toBe("form:S1");
		expect(screen.getByTestId(ids.jsonOnly).querySelectorAll("[data-anchor='field:a1'][data-active='true']").length).toBe(0);
	});
});
