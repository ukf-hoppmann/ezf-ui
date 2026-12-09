import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coreTestIds } from "../../../../../src/core";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { restoreDndLayout, stubDndLayout } from "../../../../helpers/dndLayout";
import { editor, host, nameInput, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const click = (id: string) => fireEvent.click(byId(id));
const t1 = `${editor}?processTemplate=t1`;

async function openT1() {
	await startEditor(t1);
	await screen.findByTestId(ids.fieldList);
}

/** An unsaved change (a label) and a removed field. */
function changeDraft() {
	click(ids.fieldRow("a"));
	fireEvent.change(byId(ids.fieldLabelField), { target: { value: "Jahre" } });
	click(ids.removeFieldButton);
}

/** The text of the whole JSON in „Baum + JSON“, as shown. */
const shownJson = () => [...byId(ids.jsonText).querySelectorAll("[data-line]")].map((line) => line.textContent).join("\n");

const stubClipboard = (writeText: (text: string) => Promise<void>) => Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

beforeEach(() => {
	stubDndLayout();
	resetHost();
});
afterEach(async () => {
	// The dialog queue is shared by all tests: an open dialog would block the next test.
	while (maybe(coreTestIds.modalAction("close"))) {
		fireEvent.click(byId(coreTestIds.modalAction("close")));
		await waitFor(() => expect(maybe(coreTestIds.modal)).toBeNull());
	}
	cleanup();
	restoreDndLayout();
	// @ts-expect-error: back to a browser without a clipboard (as in jsdom)
	delete navigator.clipboard;
});

describe("the JSON view of the template", () => {
	it("opens from the foot with cards, shows the unsaved state as saved, copies it, and closes without a change", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		stubClipboard(writeText);
		await openT1();
		changeDraft();
		expect((byId(ids.saveButton) as HTMLButtonElement).disabled).toBe(false);

		click(ids.jsonButton);

		expect(await screen.findByTestId(coreTestIds.modal)).toBeTruthy();
		expect(byId(coreTestIds.modalTitle).textContent).toBe("Vorlage als JSON – Studie");
		expect(byId(ids.jsonView)).toBeTruthy();
		expect(byId(ids.jsonViewMode("cards")).getAttribute("aria-pressed")).toBe("true");
		expect(byId(ids.jsonCounts).textContent).toBe("2 Formulare · 3 Felder · 1 entfernt");

		click(ids.jsonViewMode("split"));
		const text = shownJson();
		expect(text).toContain('"field_label": "Jahre"');
		expect(JSON.parse(text)[0].forms[0].form_fields.some((field: { field_id: string; active: boolean }) => field.field_id === "a" && field.active === false)).toBe(true);

		click(coreTestIds.modalAction("copy"));
		await waitFor(() => expect(writeText).toHaveBeenCalledWith(text));
		expect(await screen.findByTestId(ids.jsonCopied)).toBeTruthy();
		expect(byId(coreTestIds.modal)).toBeTruthy(); // stays open

		click(coreTestIds.modalAction("close"));
		await waitFor(() => expect(maybe(coreTestIds.modal)).toBeNull());
		expect((byId(ids.saveButton) as HTMLButtonElement).disabled).toBe(false);
		expect(nameInput().value).toBe("Studie");

		// What is shown is what is saved.
		click(ids.saveButton);
		await waitFor(() => expect(host.saved.length).toBe(1));
		expect(JSON.stringify(host.saved[0].body, null, 2)).toBe(text);
	});

	it("leaves out „JSON kopieren“ without a clipboard", async () => {
		await openT1();

		click(ids.jsonButton);
		await screen.findByTestId(coreTestIds.modal);

		expect(maybe(coreTestIds.modalAction("copy"))).toBeNull();
		expect(byId(coreTestIds.modalAction("close"))).toBeTruthy();
	});

	it("does not change the draft or „ungespeichert“ while it is open and closed", async () => {
		await openT1();
		expect((byId(ids.saveButton) as HTMLButtonElement).disabled).toBe(true);

		click(ids.jsonButton);
		await screen.findByTestId(coreTestIds.modal);
		click(coreTestIds.modalAction("close"));
		await waitFor(() => expect(maybe(coreTestIds.modal)).toBeNull());

		expect((byId(ids.saveButton) as HTMLButtonElement).disabled).toBe(true);
	});

	it("is there in the preview and for a new template (it starts with one empty form)", async () => {
		await openT1();
		click(ids.modeButton("preview"));
		expect((byId(ids.jsonButton) as HTMLButtonElement).disabled).toBe(false);
		cleanup();

		await startEditor(`${editor}?processTemplate=new`);
		click(ids.jsonButton);
		await screen.findByTestId(coreTestIds.modal);
		expect(byId(ids.jsonCounts).textContent).toBe("1 Formulare · 0 Felder · 0 entfernt");
	});
});
