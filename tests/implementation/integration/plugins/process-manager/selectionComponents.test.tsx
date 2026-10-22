import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { plugin, processManagerTestIds, TemplatePicker } from "../../../../../src/plugins/process-manager";
import { ProcessList } from "../../../../../src/plugins/process-manager/ProcessList";
import { ProcessSelect } from "../../../../../src/plugins/process-manager/ProcessSelect";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { ProcessSelectionProvider, useProcessSelectionOfAddress } from "../../../../../src/plugins/process-manager/useProcessSelection";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";

const page = "/patient/overview/process-manager/processes";
const withPatient = `${page}?piz=${anna.primary_hospital_id}`;
const saved = (id: string, name: string | null, created_at: string): Process => ({
	process_id: "t-1",
	process_name: name,
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
});
const newest = saved("p-new", "Aufnahme", "2026-10-12 14:03:27");
const older = saved("p-old", null, "2026-01-01 08:00:00");
const templates: Process[] = [
	{ process_id: "t-1", process_name: "Aufnahme", current_step: 1, changed_at: "", created_at: "" },
	{ process_id: "t-2", process_name: "Nachsorge", current_step: 1, changed_at: "", created_at: "" },
];

const backend = (templateAnswer: () => Response = () => jsonAnswer(templates)): Record<string, FakeAnswer> => ({
	"/getPatientList": () => jsonAnswer([anna]),
	"/getProcessListById": (request) => (new URL(request.url).searchParams.get("param") === "template=true" ? templateAnswer() : jsonAnswer([older, newest])),
});
const otherPlugins = [activePlugin("process-manager", plugin, ["processes"])];

function Selection() {
	return (
		<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
			<ProcessSelect />
			<ProcessList />
		</ProcessSelectionProvider>
	);
}
const where = () => screen.getByTestId(locationTestId).textContent;
const select = () => screen.getByTestId(processManagerTestIds.processSelect) as HTMLSelectElement;
const options = () => [...select().querySelectorAll("option")].map((option) => [option.value, option.textContent]);

describe("ProcessSelect and ProcessList", () => {
	afterEach(cleanup);

	it("offer the processes of the patient with name and date, the newest first and chosen", async () => {
		await renderWithPatient(<Selection />, { location: withPatient, answers: backend(), otherPlugins, lng: "de" });

		await waitFor(() => expect(select().value).toBe("p-new"));
		expect(options()).toEqual([
			["p-new", "Aufnahme · 2026-10-12 14:03"],
			["p-old", "Prozess ohne Namen · 2026-01-01 08:00"],
		]);
		expect(screen.getByTestId(processManagerTestIds.processListItem("p-new")).getAttribute("aria-current")).toBe("true");
		expect(screen.getByTestId(processManagerTestIds.processListItem("p-old")).getAttribute("aria-current")).toBeNull();
	});

	it("choose another process through the address, from the field and from the list", async () => {
		await renderWithPatient(<Selection />, { location: withPatient, answers: backend(), otherPlugins });
		await waitFor(() => expect(select().value).toBe("p-new"));

		fireEvent.change(select(), { target: { value: "p-old" } });
		await waitFor(() => expect(where()).toBe(`${withPatient}&process=p-old`));
		expect(screen.getByTestId(processManagerTestIds.processListItem("p-old")).getAttribute("aria-current")).toBe("true");

		act(() => screen.getByTestId(processManagerTestIds.processListItem("p-new")).click());
		await waitFor(() => expect(where()).toBe(`${withPatient}&process=p-new`));
		expect(select().value).toBe("p-new");
	});

	it("show a new process on top of the field, with no process of the list marked", async () => {
		await renderWithPatient(<Selection />, { location: `${withPatient}&process=new&template=t-2`, answers: backend(), otherPlugins, lng: "de" });

		await waitFor(() => expect(select().value).toBe("new"));
		expect(options()[0]).toEqual(["new", "Neuer Prozess: Nachsorge"]);
		expect((await screen.findByTestId(processManagerTestIds.processListItem("p-new"))).getAttribute("aria-current")).toBeNull();
	});
});

describe("TemplatePicker", () => {
	afterEach(cleanup);

	it("lists the templates and hands the chosen one over", async () => {
		const onSelect = vi.fn();
		await renderWithPatient(<TemplatePicker onSelect={onSelect} />, { answers: backend(), otherPlugins, lng: "de" });

		expect(screen.getByTestId(processManagerTestIds.templatePickerButton).textContent).toBe("Neuer Prozess");
		act(() => screen.getByTestId(processManagerTestIds.templatePickerButton).click());
		const option = await screen.findByTestId(processManagerTestIds.templatePickerOption("t-2"));
		expect(option.textContent).toBe("Nachsorge");
		act(() => option.click());

		expect(onSelect).toHaveBeenCalledWith(templates[1]);
		await waitFor(() => expect(screen.queryByTestId(processManagerTestIds.templatePickerOption("t-2"))).toBeNull());
	});

	it.each([
		["no templates", () => jsonAnswer([]), "Keine Vorlagen vorhanden"],
		["a failure", () => new Response(null, { status: 500 }), "Vorlagen konnten nicht geladen werden"],
	])("shows a notice for %s", async (_case, answer, text) => {
		await renderWithPatient(<TemplatePicker onSelect={vi.fn()} />, { answers: backend(answer), otherPlugins, lng: "de" });

		act(() => screen.getByTestId(processManagerTestIds.templatePickerButton).click());

		await waitFor(() => expect(screen.getByTestId(processManagerTestIds.templatePickerNotice).textContent).toBe(text));
	});
});
