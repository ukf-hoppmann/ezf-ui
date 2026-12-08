import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { editor, nameInput, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const rowIds = () => [...byId(ids.fieldList).querySelectorAll("[data-testid^='process-builder.field-row.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);

async function openT1() {
	await startEditor(`${editor}?processTemplate=t1`);
	await screen.findByTestId(ids.fieldList);
}

describe("the three columns of the editor", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
	});

	it("stacks „Hinzufügen“, the tree, and the foot in this order in the left column", async () => {
		await openT1();

		const left = byId(ids.structurePanel).parentElement!;
		const order = [ids.addPanel, ids.structurePanel, ids.editorFooter].map((id) => [...left.children].findIndex((child) => child.contains(byId(id))));
		expect(order).toEqual([0, 1, 2]);
	});

	it("keeps every paper and column at a usable lowest size, so that a small window scrolls instead of squeezing", async () => {
		await openT1();

		const minHeight = (id: string) => parseFloat(getComputedStyle(byId(id)).minHeight);
		expect(minHeight(ids.structurePanel)).toBeGreaterThanOrEqual(200);
		expect(minHeight(ids.propertiesPanel)).toBeGreaterThan(0);
		expect(minHeight(ids.removedPanel)).toBeGreaterThan(0);
		expect(getComputedStyle(byId(ids.columns)).gridTemplateColumns).toContain("minmax(320px, 1fr)");
		expect(parseFloat(getComputedStyle(byId(ids.columns)).minWidth)).toBeGreaterThanOrEqual(800);
		expect(getComputedStyle(byId(ids.editorPage)).overflowX).toBe("auto");
	});

	it("puts the tree left, the form with its fields in the middle, and the properties right, each in a paper of its own", async () => {
		await openT1();

		const structure = byId(ids.structurePanel);
		const properties = byId(ids.propertiesPanel);
		const middle = byId(ids.formEditor);
		expect(within(structure).getByTestId(ids.tree)).toBeTruthy();
		expect(within(byId(ids.addPanel)).getByTestId(ids.addItem("form"))).toBeTruthy();
		expect(structure.contains(byId(ids.addPanel))).toBe(false);
		expect(structure.parentElement!.contains(byId(ids.addPanel))).toBe(true);
		expect(within(middle).getByTestId(ids.fieldList)).toBeTruthy();
		expect(structure.contains(middle) || middle.contains(structure) || properties.contains(middle)).toBe(false);
		expect(byId(ids.columns).contains(structure) && byId(ids.columns).contains(properties)).toBe(true);
	});

	it("shows the settings of a field chosen in the list in the properties on the right", async () => {
		await openT1();
		const first = rowIds()[0]!;

		fireEvent.click(byId(ids.fieldRow(first)));

		const settings = within(byId(ids.propertiesPanel)).getByTestId(ids.fieldSettings);
		expect(settings.getAttribute("data-field-id")).toBe(first);
		expect(within(byId(ids.formEditor)).queryByTestId(ids.fieldSettings)).toBeNull();
	});

	it("ends the choice when the field is removed", async () => {
		await openT1();
		fireEvent.click(byId(ids.fieldRow(rowIds()[0]!)));

		fireEvent.click(within(byId(ids.propertiesPanel)).getByTestId(ids.removeFieldButton));

		await waitFor(() => expect(within(byId(ids.propertiesPanel)).getByTestId(ids.noFieldSelectedNotice)).toBeTruthy());
	});

	describe("the two accordions on the right", () => {
		const properties = () => byId(ids.propertiesToggle);
		const removed = () => byId(ids.removedToggle);
		const grow = (panelId: string) => getComputedStyle(byId(panelId)).flexGrow;

		it("always shows the two heads, both open at the start; „Eigenschaften“ shows the hint while no field is chosen", async () => {
			await openT1();

			expect(properties().textContent).toContain("Eigenschaften");
			expect(removed().textContent).toContain("Entfernt");
			expect(properties().getAttribute("aria-expanded")).toBe("true");
			expect(removed().getAttribute("aria-expanded")).toBe("true");
			expect(within(byId(ids.propertiesPanel)).getByTestId(ids.noFieldSelectedNotice)).toBeTruthy();
			expect(maybe(ids.fieldSettings)).toBeNull();
		});

		it("shows nothing of its content when „Eigenschaften“ is closed by hand, and the hint again when it is opened", async () => {
			await openT1();

			fireEvent.click(properties());
			expect(properties().getAttribute("aria-expanded")).toBe("false");
			expect(maybe(ids.noFieldSelectedNotice)).toBeNull();

			fireEvent.click(properties());
			expect(within(byId(ids.propertiesPanel)).getByTestId(ids.noFieldSelectedNotice)).toBeTruthy();
		});

		it("opens by itself when a field is chosen after it was closed, and stays open when another one is chosen", async () => {
			await openT1();
			fireEvent.click(properties());
			expect(properties().getAttribute("aria-expanded")).toBe("false");
			const [first, second] = rowIds();

			fireEvent.click(byId(ids.fieldRow(first!)));
			expect(properties().getAttribute("aria-expanded")).toBe("true");
			expect(byId(ids.fieldSettings).getAttribute("data-field-id")).toBe(first);

			fireEvent.click(byId(ids.fieldRow(second!)));
			expect(properties().getAttribute("aria-expanded")).toBe("true");
			expect(byId(ids.fieldSettings).getAttribute("data-field-id")).toBe(second);
		});

		it("keeps the chosen field when it is closed, and shows it again when opened", async () => {
			await openT1();
			const first = rowIds()[0]!;
			fireEvent.click(byId(ids.fieldRow(first)));

			fireEvent.click(properties());

			expect(properties().getAttribute("aria-expanded")).toBe("false");
			expect(maybe(ids.fieldSettings)).toBeNull();
			expect(byId(ids.fieldRow(first)).getAttribute("aria-selected")).toBe("true");
			fireEvent.click(properties());
			expect(byId(ids.fieldSettings).getAttribute("data-field-id")).toBe(first);
		});

		it("gives each of two open papers an equal share of the height, one open paper all of it, two closed papers none", async () => {
			await openT1();

			expect(grow(ids.propertiesPanel)).toBe("1");
			expect(grow(ids.removedPanel)).toBe("1");
			expect(getComputedStyle(byId(ids.propertiesPanel)).flexBasis).toBe(getComputedStyle(byId(ids.removedPanel)).flexBasis);

			fireEvent.click(properties());
			expect(grow(ids.propertiesPanel)).toBe("0");
			expect(grow(ids.removedPanel)).toBe("1");

			fireEvent.click(removed());
			expect(grow(ids.propertiesPanel)).toBe("0");
			expect(grow(ids.removedPanel)).toBe("0");

			fireEvent.click(properties());
			expect(grow(ids.propertiesPanel)).toBe("1");
			expect(grow(ids.removedPanel)).toBe("0");
		});
	});

	it("hides the properties in the preview and keeps the structure", async () => {
		await openT1();

		fireEvent.click(byId(ids.modeButton("preview")));

		await screen.findByTestId(ids.previewPanel);
		expect(maybe(ids.propertiesPanel)).toBeNull();
		expect(within(byId(ids.structurePanel)).getByTestId(ids.tree)).toBeTruthy();
	});

	it("shows the name of an empty title as a placeholder, so that one sees where to type", async () => {
		await startEditor(`${editor}?processTemplate=new`);

		expect(byId(ids.nameButton).textContent).toBe("Name der Vorlage");
		expect(nameInput().placeholder).toBe("Name der Vorlage");
		expect((byId(ids.formLabelField) as HTMLInputElement).placeholder).toBe("Label des Formulars");
		expect((byId(ids.formLabelField) as HTMLInputElement).value).toBe("");
	});

	it("shows a hover text only after a delay and closes it as soon as the element is pressed, so that it never covers what the press opened", async () => {
		await openT1();
		const open = byId(ids.newButton);

		fireEvent.mouseOver(open);
		expect(screen.queryByRole("tooltip")).toBeNull();
		const tip = await screen.findByRole("tooltip", undefined, { timeout: 3000 });
		expect(tip.textContent).toContain("leere Vorlage");

		fireEvent.pointerDown(open);

		await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
	});

	it("gives „Öffnen“ a hover text that is gone when its list opens, also after a click from the keyboard, and does not come back over the list", async () => {
		await openT1();
		const open = byId(ids.openButton);

		fireEvent.mouseOver(open);
		const tip = await screen.findByRole("tooltip", undefined, { timeout: 3000 });
		expect(tip.textContent).toBe("Eine andere Vorlage öffnen");

		// A click without a press of the pointer: Enter or Space on the focused button.
		fireEvent.click(open);

		// The list loads when it opens; the pointer that is over it now is over the list, not over the button below the backdrop.
		const entry = await screen.findByText("Zweite");
		await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
		fireEvent.mouseOver(entry);
		await new Promise((resolve) => setTimeout(resolve, 1200));
		expect(screen.queryByRole("tooltip")).toBeNull();
	});

	it("does not bring the hover text of „Öffnen“ back when the pointer moves over its open list", async () => {
		await openT1();
		const open = byId(ids.openButton);
		fireEvent.pointerDown(open);
		fireEvent.click(open);
		const entry = await screen.findByText("Zweite");
		fireEvent.pointerLeave(open);
		fireEvent.mouseLeave(open);

		fireEvent.mouseOver(entry);
		await new Promise((resolve) => setTimeout(resolve, 1200));

		expect(screen.queryByRole("tooltip")).toBeNull();
	});

	it("explains „Prüfen“ of the preview with a hover text", async () => {
		await startEditor(`${editor}?processTemplate=t1&mode=preview`);
		const check = await screen.findByTestId(ids.checkButton);
		expect(check.getAttribute("aria-label")).toBe("Prüfen");

		fireEvent.mouseOver(check);

		const tip = await screen.findByRole("tooltip", undefined, { timeout: 3000 });
		expect(tip.textContent).toContain("Es wird nichts gespeichert");
	});

	it("stays away after a press until the pointer has left, also when it moves on the element again", async () => {
		await openT1();
		const open = byId(ids.newButton);
		fireEvent.mouseOver(open);
		fireEvent.pointerDown(open);

		fireEvent.mouseOver(open);
		await new Promise((resolve) => setTimeout(resolve, 1200));
		expect(screen.queryByRole("tooltip")).toBeNull();

		fireEvent.pointerLeave(open);
		fireEvent.mouseLeave(open);
		fireEvent.mouseOver(open);
		await screen.findByRole("tooltip", undefined, { timeout: 3000 });
	});
});
