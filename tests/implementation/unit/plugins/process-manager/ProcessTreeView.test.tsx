import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";
import { ProcessTreeView } from "../../../../../src/plugins/process-manager/tree/ProcessTreeView";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";

afterEach(cleanup);

const deep: FormNode = { form_id: "f-deep", form_value_id: "v-deep", parent_form_value_id: "v-e", form_label: "Befund : 2026-10-13 09:00", active: true };
const entry: FormNode = {
	form_id: "f-child",
	form_value_id: "v-e",
	parent_form_value_id: "v-a",
	form_label: "Asthma",
	active: true,
	form_fields: [{ field_id: "fld-deep", field_label: "Befunde", field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: [deep] }],
};
const first: FormNode = {
	form_id: "f-a",
	form_value_id: "v-a",
	form_position: 0,
	form_label: "Aufnahme",
	active: true,
	form_fields: [{ field_id: "fld-sub", field_label: "Vorerkrankungen", field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: [entry] }],
};
const second: FormNode = { form_id: "f-b", form_position: 1, form_label: "Verlauf", active: true };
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

	it("has no actions at its rows: they stand in the bar above the form", () => {
		renderTree("f-a");

		expect(screen.queryAllByRole("button")).toHaveLength(0);
	});
});
