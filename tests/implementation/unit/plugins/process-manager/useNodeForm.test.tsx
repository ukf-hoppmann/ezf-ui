import { cleanup, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { plugin } from "../../../../../src/plugins/process-manager";
import type { Form } from "../../../../../src/plugins/process-manager/types";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/processTree";
import { useNodeForm, type NodeFormState } from "../../../../../src/plugins/process-manager/useNodeForm";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";
import { field, form, option } from "../../../../helpers/processManagerForms";

const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
const param = (request: Request) => new URL(request.url).searchParams.get("param");

async function renderNodeForm(node: FormNode, answers: Record<string, () => Response>, seed?: Form) {
	let latest!: NodeFormState;
	function Probe() {
		latest = useNodeForm(tree, node, seed);
		return null;
	}
	const host = await renderWithPatient(<Probe />, { answers, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] });
	return { ...host, current: () => latest };
}

describe("useNodeForm for a provisional entry", () => {
	afterEach(cleanup);
	const provisional: FormNode = { form_id: "f-child", form_value_id: "v-new", parent_form_value_id: "v-1", label: "Vorerkrankungen neu", active: true, subforms: [], provisional: true };
	const template = { ...form(field("flag", "bool", { field_options: [option("bool_preset_true")] })), form_id: "f-child" };

	it("loads the template form of the field and gives it the ids of the entry, with the yes/no presets", async () => {
		const { current, requests } = await renderNodeForm(provisional, { "/getFormById": () => jsonAnswer(template) });

		await waitFor(() => expect(current().status).toBe("ready"));

		expect(param(requests[0]!)).toBe("template=true&pid=t-1&fid=f-child&includeInactives=false");
		const state = current();
		if (state.status !== "ready") throw new Error("not ready");
		expect(state.form).toMatchObject({ form_id: "f-child", form_value_id: "v-new", parent_form_value_id: "v-1" });
		expect(state.form.form_fields![0]!.field_value).toBe(true);
	});
});

describe("useNodeForm with a seed", () => {
	afterEach(cleanup);
	const provisional: FormNode = { form_id: "f-child", form_value_id: "v-copy", parent_form_value_id: "v-1", label: "Vorerkrankungen neu", active: true, subforms: [], provisional: true };
	const seed: Form = { ...form(field("desc", "str", { field_value: "Diabetes" })), form_id: "f-child", form_value_id: "v-copy", parent_form_value_id: "v-1" };

	it("is ready with the seed at once and loads nothing", async () => {
		const { current, requests } = await renderNodeForm(provisional, {}, seed);

		expect(current()).toEqual({ status: "ready", form: seed });
		expect(requests).toHaveLength(0);
	});
});

describe("useNodeForm after a failed load", () => {
	afterEach(cleanup);
	const node: FormNode = { form_id: "f-a", form_value_id: "v-1", label: "Aufnahme", active: true, subforms: [] };

	it("gives the error of the request and a retry", async () => {
		const { current } = await renderNodeForm(node, { "/getRecursiveFormById": () => new Response(null, { status: 404 }) });

		await waitFor(() => expect(current().status).toBe("error"));

		expect(current()).toMatchObject({ status: "error", error: { status: 404 } });
		expect(typeof (current() as { retry: unknown }).retry).toBe("function");
	});
});
