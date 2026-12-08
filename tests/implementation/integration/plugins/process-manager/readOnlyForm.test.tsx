import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { plugin, processManagerTestIds } from "../../../../../src/plugins/process-manager";
import type { TreeRef } from "../../../../../src/plugins/process-manager/tree/processTree";
import { ProcessView } from "../../../../../src/plugins/process-manager/tree/ProcessView";
import { ProcessSelectionProvider, useProcessSelectionOfAddress } from "../../../../../src/plugins/process-manager/tree/useProcessSelection";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";
import { field, option } from "../../../../helpers/processManagerForms";

afterEach(cleanup);

const ids = processManagerTestIds;
const location = `/process-manager/processes/process-manager/processes?piz=${anna.primary_hospital_id}&processValue=p-1`;
const treeRef: TreeRef = { template: false, pid: "p-1" };
const process: Process = { process_id: "t-1", process_name: "Aufnahme", process_value_id: "p-1", active: false, current_step: 1, changed_at: "", created_at: "2026-10-12 14:03:00" };

const answers = {
	"/getPatientList": () => jsonAnswer([anna]),
	"/getProcessListById": () => jsonAnswer([process]),
	"/getTreeByProcessValueId": () =>
		jsonAnswer({
			process_id: "t-1",
			process_value_id: "p-1",
			process_name: "Aufnahme",
			current_step: 1,
			forms: [{ form_id: "f-a", form_label: "Formular f-a", form_position: 0, active: true, form_value_id: "v-f-a" }],
		}),
	"/getFormById": () =>
		jsonAnswer({
			form_id: "f-a",
			form_name: "f-a",
			form_label: "Formular f-a",
			form_position: 0,
			active: true,
			created_at: "2026-10-12 14:03:00",
			form_value_id: "v-f-a",
			form_fields: [field("name", "str", { field_value: "alt", field_label: "Name", field_options: [option("required_field")] })],
		}),
};

function Harness({ readOnly }: { readOnly: boolean }) {
	return (
		<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
			<ProcessView treeRef={treeRef} readOnly={readOnly} />
		</ProcessSelectionProvider>
	);
}

async function renderProcess(readOnly: boolean) {
	await renderWithPatient(<Harness readOnly={readOnly} />, { location, guard: true, answers, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] });
	return (await screen.findByTestId(ids.formField("name"))) as HTMLInputElement;
}

describe("the form of a read-only process on the page", () => {
	it("shows the values in disabled fields", async () => {
		const input = await renderProcess(true);

		expect(input.value).toBe("alt");
		expect(input.disabled).toBe(true);
	});

	it("has no button to save, and says that the process is inactive and only to be read", async () => {
		await renderProcess(true);

		expect(screen.queryByTestId(ids.formSaveButton)).toBeNull();
		expect(screen.queryByTestId(ids.formDiscardButton)).toBeNull();
		expect(screen.getByTestId(ids.formState).getAttribute("data-state")).toBe("readonly");
	});

	it("keeps everything as before for a process that is not read only", async () => {
		const input = await renderProcess(false);

		expect(input.disabled).toBe(false);
		expect(screen.getByTestId(ids.formSaveButton)).toBeTruthy();
		expect(screen.getByTestId(ids.formState).getAttribute("data-state")).toBe("saved");
	});
});
