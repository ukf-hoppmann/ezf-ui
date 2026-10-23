import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/processTree";
import { ProcessTreeView } from "../../../../../src/plugins/process-manager/ProcessTreeView";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";

afterEach(cleanup);

const deep: FormNode = { form_id: "f-deep", form_value_id: "v-deep", parent_form_value_id: "v-e", label: "Befund : 2026-10-13 09:00", active: true, subforms: [] };
const entry: FormNode = {
	form_id: "f-child",
	form_value_id: "v-e",
	parent_form_value_id: "v-a",
	label: "Asthma",
	active: true,
	subforms: [{ field_id: "fld-deep", label: "Befunde", child_form_id: "f-child", options: [], entries: [deep] }],
};
const first: FormNode = {
	form_id: "f-a",
	form_value_id: "v-a",
	form_position: 0,
	label: "Aufnahme",
	active: true,
	subforms: [{ field_id: "fld-sub", label: "Vorerkrankungen", child_form_id: "f-child", options: [], entries: [entry] }],
};
const second: FormNode = { form_id: "f-b", form_position: 1, label: "Verlauf", active: true, subforms: [] };
const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: "Prozess", current_step: 1, forms: [first, second] };

const node = (key: string) => screen.getByTestId(processManagerTestIds.treeNode(key));

function renderTree(selectedKey: string | undefined) {
	const onSelect = vi.fn();
	render(<ProcessTreeView tree={tree} selectedKey={selectedKey} onSelect={onSelect} />);
	return { onSelect };
}

describe("ProcessTreeView", () => {
	it("shows main forms, subform fields, and entries at any depth with their labels", () => {
		renderTree("f-a");
		expect(screen.getByTestId(processManagerTestIds.processTree)).toBeDefined();
		expect(node("f-a").textContent).toContain("Aufnahme");
		expect(node("f-b").textContent).toContain("Verlauf");
		expect(screen.getByTestId(processManagerTestIds.treeSubform("f-a", "fld-sub")).textContent).toContain("Vorerkrankungen");
		expect(node("v-e").textContent).toContain("Asthma");
		expect(screen.getByTestId(processManagerTestIds.treeSubform("v-e", "fld-deep")).textContent).toContain("Befunde");
		expect(node("v-deep").textContent).toContain("Befund : 2026-10-13 09:00");
	});

	it("shows the number of entries next to each subform field", () => {
		renderTree("f-a");
		expect(screen.getByTestId(processManagerTestIds.treeSubformCount("f-a", "fld-sub")).textContent).toBe("1");
		expect(screen.getByTestId(processManagerTestIds.treeSubformCount("v-e", "fld-deep")).textContent).toBe("1");
	});

	it("tells the kind of each row by an icon", () => {
		renderTree("f-a");
		expect(screen.getByTestId(processManagerTestIds.treeIcon("f-a")).getAttribute("data-kind")).toBe("form");
		expect(screen.getByTestId(processManagerTestIds.treeIcon("v-e")).getAttribute("data-kind")).toBe("entry");
		expect(screen.getByTestId(processManagerTestIds.treeIcon("subform:f-a:fld-sub")).getAttribute("data-kind")).toBe("subform");
	});

	it("marks the chosen node only", () => {
		renderTree("v-e");
		expect(node("v-e").hasAttribute("data-selected")).toBe(true);
		expect(node("f-a").hasAttribute("data-selected")).toBe(false);
	});

	it("marks nothing without a chosen node", () => {
		renderTree(undefined);
		expect(node("f-a").hasAttribute("data-selected")).toBe(false);
	});

	it("reports a click on a main form or an entry with its key", () => {
		const { onSelect } = renderTree("f-a");
		fireEvent.click(node("f-b"));
		expect(onSelect).toHaveBeenLastCalledWith("f-b");
		fireEvent.click(node("v-deep"));
		expect(onSelect).toHaveBeenLastCalledWith("v-deep");
	});

	it("does not choose a subform field, and does not report the node that is already chosen", () => {
		const { onSelect } = renderTree("f-a");
		fireEvent.click(screen.getByTestId(processManagerTestIds.treeSubform("f-a", "fld-sub")));
		fireEvent.click(node("f-a"));
		expect(onSelect).not.toHaveBeenCalled();
	});

	describe("copy symbol", () => {
		const copyId = processManagerTestIds.treeCopyEntry;
		const allCopySymbols = () => screen.queryAllByTestId(/^process-manager\.tree-copy-entry\./);
		const single = { id: "o-1", option: "single_child_formvalue", active: true };

		it("shows the symbol at saved entries at any depth, and not at main forms or subform fields", () => {
			render(<ProcessTreeView tree={tree} selectedKey="f-a" onSelect={vi.fn()} onCopyEntry={vi.fn()} />);

			expect(screen.getByTestId(copyId("v-e"))).toBeDefined();
			expect(screen.getByTestId(copyId("v-deep"))).toBeDefined();
			expect(screen.queryByTestId(copyId("f-a"))).toBeNull();
			expect(allCopySymbols()).toHaveLength(2);
		});

		it("shows no symbol without a handler", () => {
			renderTree("f-a");

			expect(allCopySymbols()).toHaveLength(0);
		});

		it("shows no symbol at an entry that is not saved yet", () => {
			const fresh: FormNode = { ...entry, form_value_id: "v-new", provisional: true, subforms: [] };
			const withFresh: ProcessTree = { ...tree, forms: [{ ...first, subforms: [{ ...first.subforms[0]!, entries: [entry, fresh] }] }, second] };
			render(<ProcessTreeView tree={withFresh} onSelect={vi.fn()} onCopyEntry={vi.fn()} />);

			expect(screen.queryByTestId(copyId("v-new"))).toBeNull();
			expect(screen.getByTestId(copyId("v-e"))).toBeDefined();
		});

		it("calls the handler with the key of the entry and does not choose the row", () => {
			const onSelect = vi.fn();
			const onCopyEntry = vi.fn();
			render(<ProcessTreeView tree={tree} selectedKey="f-a" onSelect={onSelect} onCopyEntry={onCopyEntry} />);

			fireEvent.click(screen.getByTestId(copyId("v-e")));

			expect(onCopyEntry).toHaveBeenCalledWith("v-e");
			expect(onSelect).not.toHaveBeenCalled();
		});

		it("shows no symbol in a field with only one entry, because a copy would be a second entry", () => {
			const onlyOne: ProcessTree = { ...tree, forms: [{ ...first, subforms: [{ ...first.subforms[0]!, options: [single] }] }, second] };
			render(<ProcessTreeView tree={onlyOne} selectedKey="f-a" onSelect={vi.fn()} onCopyEntry={vi.fn()} />);

			expect(screen.queryByTestId(copyId("v-e"))).toBeNull();
			expect(screen.getByTestId(copyId("v-deep"))).toBeDefined();
		});

		it("tells in its tooltip what the copy will be", async () => {
			render(<ProcessTreeView tree={tree} selectedKey="f-a" onSelect={vi.fn()} onCopyEntry={vi.fn()} />);

			fireEvent.mouseOver(screen.getByTestId(copyId("v-e")));

			expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe("Create a new entry with the values of this entry");
		});
	});
});
