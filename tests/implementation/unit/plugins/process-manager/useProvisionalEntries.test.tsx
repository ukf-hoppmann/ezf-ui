import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { modals, unsavedChanges } from "../../../../../src/core";
import { plugin } from "../../../../../src/plugins/process-manager";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";
import type { Process, FieldOption, Form } from "../../../../../src/plugins/process-manager/types";
import { ProcessSelectionProvider, useProcessSelection, useProcessSelectionOfAddress, type ProcessSelectionState } from "../../../../../src/plugins/process-manager/tree/useProcessSelection";
import { useProvisionalEntries, type ProvisionalEntries } from "../../../../../src/plugins/process-manager/form/useProvisionalEntries";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const page = "/process-manager/processes/process-manager/processes";
const withPatient = `${page}?piz=${anna.primary_hospital_id}&processValue=p-1`;
const savedProcess: Process = { process_id: "t-1", process_name: "Aufnahme", process_value_id: "p-1", current_step: 1, changed_at: "2026-10-12 14:03:00", created_at: "2026-10-12 14:03:00" };
const answers = { "/getPatientList": () => jsonAnswer([anna]), "/getProcessListById": () => jsonAnswer([savedProcess]) };

const single: FieldOption = { id: "o-1", option: "single_child_formvalue", active: true };
const entry = (id: string): FormNode => ({ form_id: "f-child", form_value_id: id, parent_form_value_id: "v-main", form_label: `Vorerkrankungen : ${id}`, active: true });
const mainNode = (extra: Partial<FormNode> = {}, options: FieldOption[] = [], entries: FormNode[] = [entry("v-old")]): FormNode => ({
	form_id: "f-main",
	form_value_id: "v-main",
	form_label: "Aufnahme",
	active: true,
	form_fields: [{ field_id: "fld-1", field_label: "Vorerkrankungen", field_type: "form", active: true, child_form_id: "f-child", field_options: options, child_forms: entries }],
	...extra,
});
const treeOf = (main: FormNode): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [main] });

async function renderEntries(initial: ProcessTree | undefined, location = `${withPatient}&form=f-main`) {
	let latest: ProvisionalEntries | undefined;
	let selection!: ProcessSelectionState;
	let setTree!: (tree: ProcessTree | undefined) => void;
	function Probe({ tree }: { tree: ProcessTree | undefined }) {
		selection = useProcessSelection();
		latest = useProvisionalEntries(tree);
		return null;
	}
	function Harness() {
		const [tree, set] = useState(initial);
		setTree = set;
		return (
			<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
				<Probe tree={tree} />
			</ProcessSelectionProvider>
		);
	}
	const host = await renderWithPatient(<Harness />, { location, guard: true, answers, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] });
	await waitFor(() => expect(selection.processValueId).toBe("p-1"));
	return {
		...host,
		latest: () => latest!,
		selectForm: (key: string) => selection.selectForm(key),
		reload: (next: ProcessTree) => act(() => setTree(next)),
	};
}
const where = () => screen.getByTestId(locationTestId).textContent;
const entryIds = (entries: ProvisionalEntries) => entries.tree!.forms[0]!.form_fields![0]!.child_forms!.map((e) => e.form_value_id);

describe("useProvisionalEntries", () => {
	const alert = vi.spyOn(modals, "alert");
	beforeEach(() => alert.mockReset().mockResolvedValue(undefined));
	afterEach(cleanup);

	it("has no tree while the tree is missing", async () => {
		const { latest } = await renderEntries(undefined);

		expect(latest().tree).toBeUndefined();
	});

	it("starts an entry: it hangs on top of its field as a provisional node, the address names it, with a new history entry", async () => {
		const { latest, router } = await renderEntries(treeOf(mainNode()));

		act(() => latest().startEntry("f-main", "fld-1"));

		await waitFor(() => expect(entryIds(latest())).toHaveLength(2));
		const [fresh] = latest().tree!.forms[0]!.form_fields![0]!.child_forms!;
		expect(fresh).toMatchObject({ form_id: "f-child", parent_form_value_id: "v-main", provisional: true, form_label: "Vorerkrankungen new" });
		expect(fresh!.form_value_id).toMatch(/^[0-9a-f-]{36}$/);
		expect(where()).toBe(`${withPatient}&form=${fresh!.form_value_id}`);
		expect(router!.state.historyAction).toBe("PUSH");
	});

	it("does not start an entry below a form that is not saved yet, and tells the user to save first", async () => {
		const { latest } = await renderEntries(treeOf(mainNode({ form_value_id: undefined })));

		act(() => latest().startEntry("f-main", "fld-1"));

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning", title: "Save first" })));
		expect(entryIds(latest())).toEqual(["v-old"]);
		expect(where()).toBe(`${withPatient}&form=f-main`);
	});

	it("leaves nothing in the tree when the question of the core before the move is declined", async () => {
		const confirm = vi.spyOn(modals, "confirm").mockResolvedValue(false);
		const { latest } = await renderEntries(treeOf(mainNode()));
		const release = unsavedChanges.report({ scope: "query" });

		try {
			act(() => latest().startEntry("f-main", "fld-1"));

			await waitFor(() => expect(confirm).toHaveBeenCalled());
			expect(entryIds(latest())).toEqual(["v-old"]);
			expect(where()).toBe(`${withPatient}&form=f-main`);
		} finally {
			release();
			confirm.mockRestore();
		}
	});

	it("goes to the entry that exists in a field with only one entry, instead of starting another", async () => {
		const { latest } = await renderEntries(treeOf(mainNode({}, [single])));

		act(() => latest().startEntry("f-main", "fld-1"));

		await waitFor(() => expect(where()).toBe(`${withPatient}&form=v-old`));
		expect(entryIds(latest())).toEqual(["v-old"]);
	});

	it("starts the first entry of a field with only one entry when it has none", async () => {
		const { latest } = await renderEntries(treeOf(mainNode({}, [single], [])));

		act(() => latest().startEntry("f-main", "fld-1"));

		await waitFor(() => expect(entryIds(latest())).toHaveLength(1));
	});

	describe("copyEntry", () => {
		const original: Form = {
			form_id: "f-child",
			form_name: "f-child",
			form_label: "Vorerkrankung",
			form_position: 0,
			active: true,
			created_at: "",
			form_value_id: "v-old",
			parent_form_value_id: "v-main",
			form_fields: [{ field_id: "desc", field_name: "desc", field_label: "Beschreibung", field_type: "str", field_order: 0, field_value: "Diabetes", active: true }],
		};

		it("hangs a copy on top of its field, chooses it, and keeps the values of the original as its seed", async () => {
			const { latest } = await renderEntries(treeOf(mainNode()), `${withPatient}&form=v-old`);

			act(() => latest().copyEntry("v-old", original));

			await waitFor(() => expect(entryIds(latest())).toHaveLength(2));
			const [copy] = latest().tree!.forms[0]!.form_fields![0]!.child_forms!;
			expect(copy).toMatchObject({ form_id: "f-child", parent_form_value_id: "v-main", provisional: true, form_label: "Vorerkrankungen new" });
			expect(copy!.form_value_id).not.toBe("v-old");
			expect(where()).toBe(`${withPatient}&form=${copy!.form_value_id}`);
			expect(latest().seedOf(copy!.form_value_id!)).toMatchObject({ form_value_id: copy!.form_value_id, parent_form_value_id: "v-main" });
			expect(latest().seedOf(copy!.form_value_id!)!.form_fields![0]!.field_value).toBe("Diabetes");
		});

		it("makes no copy in a field with only one entry", async () => {
			const { latest } = await renderEntries(treeOf(mainNode({}, [single])), `${withPatient}&form=v-old`);

			act(() => latest().copyEntry("v-old", original));

			expect(entryIds(latest())).toEqual(["v-old"]);
			expect(where()).toBe(`${withPatient}&form=v-old`);
		});

		it("forgets the seed with the entry when the view moves on", async () => {
			const { latest, selectForm } = await renderEntries(treeOf(mainNode()), `${withPatient}&form=v-old`);
			act(() => latest().copyEntry("v-old", original));
			await waitFor(() => expect(entryIds(latest())).toHaveLength(2));
			const key = entryIds(latest())[0]!;

			act(() => selectForm("v-old"));

			await waitFor(() => expect(latest().seedOf(key)).toBeUndefined());
		});
	});

	it("drops the entry when the view moves to another node", async () => {
		const { latest, selectForm } = await renderEntries(treeOf(mainNode()));
		act(() => latest().startEntry("f-main", "fld-1"));
		await waitFor(() => expect(entryIds(latest())).toHaveLength(2));

		act(() => selectForm("v-old"));

		await waitFor(() => expect(entryIds(latest())).toEqual(["v-old"]));
	});

	it("discard goes back to the parent, and the entry is gone", async () => {
		const { latest } = await renderEntries(treeOf(mainNode()));
		act(() => latest().startEntry("f-main", "fld-1"));
		await waitFor(() => expect(entryIds(latest())).toHaveLength(2));
		const key = entryIds(latest())[0]!;

		act(() => latest().discard(key));

		await waitFor(() => expect(where()).toBe(`${withPatient}&form=f-main`));
		expect(entryIds(latest())).toEqual(["v-old"]);
	});

	it("does not hang the entry twice once the reloaded tree has it", async () => {
		const { latest, reload } = await renderEntries(treeOf(mainNode()));
		act(() => latest().startEntry("f-main", "fld-1"));
		await waitFor(() => expect(entryIds(latest())).toHaveLength(2));
		const key = entryIds(latest())[0]!;

		reload(treeOf(mainNode({}, [], [{ ...entry(key), form_label: "Vorerkrankungen : 2026-10-23 09:00" }, entry("v-old")])));

		await waitFor(() => expect(latest().tree!.forms[0]!.form_fields![0]!.child_forms!.map((e) => e.form_label)).toEqual(["Vorerkrankungen : 2026-10-23 09:00", "Vorerkrankungen : v-old"]));
	});
});
