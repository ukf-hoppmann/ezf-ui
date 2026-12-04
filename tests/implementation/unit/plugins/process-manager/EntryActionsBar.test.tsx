import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntryActionsBar } from "../../../../../src/plugins/process-manager/entries/EntryActionsBar";
import type { FormNode, ProcessTree, SubformNode } from "../../../../../src/plugins/process-manager/tree/processTree";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";

afterEach(cleanup);

const ids = processManagerTestIds;
const entry = (id: string): FormNode => ({ form_id: "f-child", form_value_id: id, parent_form_value_id: "v-main", form_label: id, active: true });
const field = (id: string, entries: FormNode[] = []): SubformNode => ({ field_id: id, field_label: `Feld ${id}`, field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: entries });
const main = (subforms: SubformNode[]): FormNode => ({ form_id: "f-main", form_value_id: "v-main", form_label: "Aufnahme", active: true, form_fields: subforms });
const treeOf = (...forms: FormNode[]): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms });

function renderBar(node: FormNode, tree: ProcessTree = treeOf(node)) {
	const onCopy = vi.fn();
	render(<EntryActionsBar tree={tree} node={node} onCopy={onCopy} />);
	return { onCopy };
}

describe("EntryActionsBar", () => {
	it("copies the shown entry through the handler of the page", () => {
		const child = entry("v-1");
		const { onCopy } = renderBar(child, treeOf(main([field("a", [child])])));

		fireEvent.click(screen.getByTestId(ids.entryActionCopy));

		expect(onCopy).toHaveBeenCalledWith("v-1");
	});

	it("leaves the copy symbol out of a read-only process but keeps the bar and its height", () => {
		const child = entry("v-1");
		render(<EntryActionsBar tree={treeOf(main([field("a", [child])]))} node={child} readOnly onCopy={vi.fn()} />);

		expect(screen.getByTestId(ids.entryActions)).toBeTruthy();
		expect(screen.queryByTestId(ids.entryActionCopy)).toBeNull();
	});

	it("shows an empty bar of the same height for a main form, which cannot be copied", () => {
		renderBar(main([field("a")]));

		expect(screen.getByTestId(ids.entryActions)).toBeTruthy();
		expect(screen.queryByTestId(ids.entryActionCopy)).toBeNull();
	});

	it("tells the reason in the tooltip of a greyed-out copy symbol (the texts are not loaded here, the test sees their keys)", async () => {
		const fresh: FormNode = { ...entry("v-new"), provisional: true };
		renderBar(fresh, treeOf(main([field("a", [fresh, entry("v-1")])])));

		expect((screen.getByTestId(ids.entryActionCopy) as HTMLButtonElement).disabled).toBe(true);
		fireEvent.mouseOver(screen.getByTestId(ids.entryActionCopy).parentElement!);

		expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe("subform.copyUnsaved");
	});
});
