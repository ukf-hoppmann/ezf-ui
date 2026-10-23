import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntryActionsProvider, type EntryActions } from "../../../../../src/plugins/process-manager/entryActions";
import { EntryActionsBar } from "../../../../../src/plugins/process-manager/EntryActionsBar";
import type { FormNode, ProcessTree, SubformNode } from "../../../../../src/plugins/process-manager/processTree";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";

afterEach(cleanup);

const ids = processManagerTestIds;
const entry = (id: string): FormNode => ({ form_id: "f-child", form_value_id: id, parent_form_value_id: "v-main", label: id, active: true, subforms: [] });
const field = (id: string, entries: FormNode[] = []): SubformNode => ({ field_id: id, label: `Feld ${id}`, child_form_id: "f-child", options: [], entries });
const main = (subforms: SubformNode[], extra: Partial<FormNode> = {}): FormNode => ({ form_id: "f-main", form_value_id: "v-main", label: "Aufnahme", active: true, subforms, ...extra });
const treeOf = (...forms: FormNode[]): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms });

function renderBar(node: FormNode, tree: ProcessTree = treeOf(node), withAdd = true) {
	const startEntry = vi.fn();
	const onCopy = vi.fn();
	const actions = { startEntry, copyEntry: vi.fn(), seedOf: vi.fn(), discard: vi.fn() } satisfies EntryActions;
	render(
		<EntryActionsProvider value={actions}>
			<EntryActionsBar tree={tree} node={node} place="tree" withAdd={withAdd} onCopy={onCopy} />
		</EntryActionsProvider>,
	);
	return { startEntry, onCopy };
}

describe("EntryActionsBar", () => {
	it("starts an entry right away when the node has one subform field", () => {
		const { startEntry } = renderBar(main([field("a")]));

		fireEvent.click(screen.getByTestId(ids.entryActionAdd("tree")));

		expect(startEntry).toHaveBeenCalledWith("f-main", "a");
	});

	it("opens a menu of the subform fields when there are several, and starts the entry in the one chosen", () => {
		const { startEntry } = renderBar(main([field("a"), field("b")]));

		fireEvent.click(screen.getByTestId(ids.entryActionAdd("tree")));
		expect(startEntry).not.toHaveBeenCalled();
		fireEvent.click(screen.getByTestId(ids.entryActionAddOption("tree", "b")));

		expect(startEntry).toHaveBeenCalledWith("f-main", "b");
	});

	it("leaves out „+“ when the place does not want it, and keeps copying", () => {
		const withField: FormNode = { ...entry("v-2"), subforms: [field("deep")] };
		renderBar(withField, treeOf(main([field("a", [withField])])), false);

		expect(screen.queryByTestId(ids.entryActionAdd("tree"))).toBeNull();
		expect(screen.getByTestId(ids.entryActionCopy("tree"))).toBeTruthy();
	});

	it("copies the shown entry through the handler of the page", () => {
		const child = entry("v-1");
		const { onCopy } = renderBar(child, treeOf(main([field("a", [child])])));

		fireEvent.click(screen.getByTestId(ids.entryActionCopy("tree")));

		expect(onCopy).toHaveBeenCalledWith("v-1");
	});

	it("shows an empty bar of the same height for a main form without subform fields", () => {
		renderBar(main([]));

		expect(screen.getByTestId(ids.entryActions("tree"))).toBeTruthy();
		expect(screen.queryByTestId(ids.entryActionAdd("tree"))).toBeNull();
		expect(screen.queryByTestId(ids.entryActionCopy("tree"))).toBeNull();
	});

	it("greys out „+“ for a form that is not saved yet and does not start an entry", () => {
		const { startEntry } = renderBar(main([field("a")], { form_value_id: undefined }));
		const add = screen.getByTestId(ids.entryActionAdd("tree")) as HTMLButtonElement;

		fireEvent.click(add);

		expect(add.disabled).toBe(true);
		expect(startEntry).not.toHaveBeenCalled();
	});

	it("tells the reason in the tooltip of a greyed-out copy symbol (the texts are not loaded here, the test sees their keys)", async () => {
		const fresh: FormNode = { ...entry("v-new"), provisional: true };
		renderBar(fresh, treeOf(main([field("a", [fresh, entry("v-1")])])));

		fireEvent.mouseOver(screen.getByTestId(ids.entryActionCopy("tree")).parentElement!);

		expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe("subform.copyUnsaved");
	});

	it("says in the tooltip of „+“ which field the entry goes to", async () => {
		renderBar(main([field("a")]));

		fireEvent.mouseOver(screen.getByTestId(ids.entryActionAdd("tree")).parentElement!);

		expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe("subform.newEntryIn");
	});
});
