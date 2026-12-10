import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, LoggerOriginProvider, logging, MemorySink, modals } from "../../../../../src/core";
import { patientFormValues } from "../../../../../src/plugins/patient/patientFormModel";
import { usePatientSave, type PatientSave } from "../../../../../src/plugins/patient/usePatientSave";
import type { FakeAnswer } from "../../../../helpers/fakeBackend";
import { anna, renderWithPatient } from "../../../../helpers/patientHost";

const errorAnswer = (status: number, body?: unknown) =>
	new Response(body === undefined ? null : JSON.stringify(body), { status, headers: body === undefined ? undefined : { "Content-Type": "application/json" } });

async function renderSave(answer: FakeAnswer) {
	let latest!: PatientSave;
	function Probe() {
		latest = usePatientSave();
		return null;
	}
	// In the app the hook runs on a page of `patient`, whose boundary sets the origin.
	await renderWithPatient(
		<LoggerOriginProvider origin="patient">
			<Probe />
		</LoggerOriginProvider>,
		{ answers: { "/persistPatient": answer } },
	);
	return { save: () => act(() => latest.save(anna, patientFormValues(anna), false)) };
}

describe("usePatientSave", () => {
	const show = vi.spyOn(banners, "show");
	const alert = vi.spyOn(modals, "alert");
	const sink = new MemorySink("usePatientSave-test");
	const errorEntries = () => sink.entries.filter((entry) => entry.level === "error");

	beforeEach(() => {
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
		alert.mockReset().mockResolvedValue(undefined);
		logging.addSink(sink, { level: "debug" });
	});
	afterEach(() => {
		logging.removeSink(sink.name);
		sink.clear();
		cleanup();
	});

	it("saves the patient and shows the short success banner", async () => {
		const { save } = await renderSave(new Response(null));

		await expect(save()).resolves.toBeUndefined();

		expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
		expect(alert).not.toHaveBeenCalled();
	});

	it("counts a 2xx answer with a body as saved: the success banner, no dialog", async () => {
		const { save } = await renderSave(new Response(JSON.stringify({ userMessage: "ignored" }), { status: 200, headers: { "Content-Type": "application/json" } }));

		await expect(save()).resolves.toBeUndefined();

		expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
		expect(alert).not.toHaveBeenCalled();
	});

	it("shows the rejection of the backend (an error status with the error contract) in a dialog without a log entry, and rejects", async () => {
		const { save } = await renderSave(
			errorAnswer(500, { status: 500, code: "patient_persistence_failed", user_message: "The PIZ is already used", detailed_message: "duplicate" }),
		);

		await expect(save()).rejects.toBeDefined();

		expect(alert).toHaveBeenCalledTimes(1);
		expect(alert).toHaveBeenCalledWith(
			expect.objectContaining({ title: "The patient was not saved", message: "The PIZ is already used", details: [expect.objectContaining({ value: "duplicate" })] }),
		);
		expect(errorEntries()).toEqual([]);
		expect(show).not.toHaveBeenCalled();
	});

	it("shows the message of an error answer of the backend like a rejection, without a log entry, and rejects", async () => {
		const { save } = await renderSave(errorAnswer(403, { userMessage: "Keine Berechtigung" }));

		await expect(save()).rejects.toBeDefined();

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ title: "The patient was not saved", message: "Keine Berechtigung" }));
		expect(errorEntries()).toEqual([]);
	});

	it("logs a failed request, tells the user, and rejects", async () => {
		const { save } = await renderSave(errorAnswer(500));

		await expect(save()).rejects.toBeDefined();

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", message: "The patient could not be saved" }));
		expect(errorEntries()).toEqual([expect.objectContaining({ origin: "patient", action: "save-patient" })]);
		expect(show).not.toHaveBeenCalled();
	});

	it("logs an error answer without a message and tells the user", async () => {
		const { save } = await renderSave(errorAnswer(400));

		await expect(save()).rejects.toBeDefined();

		expect(alert).toHaveBeenCalledWith(expect.objectContaining({ message: "The patient could not be saved" }));
		expect(errorEntries()).toHaveLength(1);
	});

	it("shows nothing and logs nothing when the user is no longer logged in, and rejects", async () => {
		const { save } = await renderSave(errorAnswer(401));

		await expect(save()).rejects.toBeDefined();

		expect(alert).not.toHaveBeenCalled();
		expect(errorEntries()).toEqual([]);
	});
});
