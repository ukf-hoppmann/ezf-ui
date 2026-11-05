import { act, cleanup, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { plugin, processManagerTestIds, TemplatePicker } from "../../../../../src/plugins/process-manager";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";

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

	it("gives an icon-only button its accessible name", async () => {
		await renderWithPatient(<TemplatePicker onSelect={vi.fn()} label={<span>▾</span>} icon={null} aria-label="Vorlage öffnen" />, { answers: backend(), otherPlugins, lng: "de" });

		expect(screen.getByTestId(processManagerTestIds.templatePickerButton).getAttribute("aria-label")).toBe("Vorlage öffnen");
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
