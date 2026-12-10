import { configureStore } from "@reduxjs/toolkit";
import { describe, expect, it, vi } from "vitest";
import { patientApi } from "../../../../../src/plugins/patient/api";
import type { Patient } from "../../../../../src/plugins/patient/types";
import { fakeBackendUrl, fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";

const anna: Patient = {
	id: "id-1",
	first_name: "Anna",
	last_name: "Muster",
	date_of_birth: "1980-01-02",
	sex: "f",
	primary_hospital_id: "05687261",
	identifiers: [],
};
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

function lookup(answers: Record<string, FakeAnswer>, piz = "05687261") {
	const { connection, requests } = fakeConnection(answers);
	const store = configureStore({
		reducer: { [patientApi.reducerPath]: patientApi.reducer },
		middleware: (getDefault) => getDefault({ thunk: { extraArgument: { connection } } }).concat(patientApi.middleware),
	});
	return { requests, result: store.dispatch(patientApi.endpoints.getPatientByPiz.initiate(piz)) };
}

describe("the patient API: the lookup by PIZ", () => {
	it("has its cache under patient.api", () => {
		expect(patientApi.reducerPath).toBe("patient.api");
	});

	it("asks getPatientList with the filter “primary_hospital_id equals <PIZ>”, not “contains”", async () => {
		const { requests, result } = lookup({ "/getPatientList": json([anna]) });
		await result;

		const url = new URL(requests[0]!.url);
		expect(url.origin + url.pathname).toBe(`${fakeBackendUrl}/getPatientList`);
		const [table, filter] = url.searchParams.get("query")!.split("&") as [string, string];
		expect(table).toBe("table=patients");
		const { filtering } = JSON.parse(atob(filter.replace("filter=", ""))).tablefilterquery.properties;
		expect(filtering.columns).toEqual([{ type: "name", table: "patients", pivot: "primary_hospital_id", expression: "equals+05687261" }]);
	});

	it("finds exactly one patient", async () => {
		const { data } = await lookup({ "/getPatientList": json([anna]) }).result;

		expect(data).toEqual({ status: "found", patient: anna });
	});

	it("finds none when no patient has this PIZ", async () => {
		const { data } = await lookup({ "/getPatientList": json([]) }).result;

		expect(data).toEqual({ status: "notFound" });
	});

	it("reports several patients as ambiguous, with their number", async () => {
		const { data } = await lookup({ "/getPatientList": json([anna, { ...anna, id: "id-2" }]) }).result;

		expect(data).toEqual({ status: "ambiguous", count: 2 });
	});

	it("fails when the backend fails", async () => {
		const { isError } = await lookup({ "/getPatientList": new Response(null, { status: 500 }) }).result;

		expect(isError).toBe(true);
	});
});

describe("the patient API: saving", () => {
	function setup(answers: Record<string, FakeAnswer>) {
		const { connection, requests } = fakeConnection(answers);
		const store = configureStore({
			reducer: { [patientApi.reducerPath]: patientApi.reducer },
			middleware: (getDefault) => getDefault({ thunk: { extraArgument: { connection } } }).concat(patientApi.middleware),
		});
		const save = (patient: Patient, isNew = false) => store.dispatch(patientApi.endpoints.persistPatient.initiate({ patient, isNew }));
		const requestsTo = (path: string) => requests.filter((request) => new URL(request.url).pathname === path);
		return { store, save, requests, requestsTo };
	}

	it("posts the patient as `patient_core` of an existing patient (`is_new: false`) to persistPatient", async () => {
		const { save, requests } = setup({ "/persistPatient": new Response(null) });

		await save(anna);

		expect(requests[0]!.method).toBe("POST");
		expect(new URL(requests[0]!.url).pathname).toBe("/persistPatient");
		expect(await requests[0]!.json()).toEqual({ is_new: false, patient_core: anna });
	});

	it("posts a new patient with `is_new: true`", async () => {
		const { save, requests } = setup({ "/persistPatient": new Response(null) });

		await save(anna, true);

		expect(await requests[0]!.json()).toEqual({ is_new: true, patient_core: anna });
	});

	it("reports an empty answer as saved", async () => {
		const { save } = setup({ "/persistPatient": new Response(null) });

		const result = await save(anna);

		expect(result).toEqual({ data: undefined });
	});

	it("counts every 2xx answer as saved, even with a body (a rejection as 200 is not part of the contract)", async () => {
		const { save } = setup({ "/persistPatient": json({ userMessage: "PIZ already used" }) });

		const result = await save(anna);

		expect(result).toEqual({ data: undefined });
	});

	it("fails with the error contract of the backend when it rejects the patient (an error status, not a 200 with a body)", async () => {
		const body = { status: 500, code: "patient_persistence_failed", user_message: "Failed to persist patient data", detailed_message: "duplicate key" };
		const { save } = setup({ "/persistPatient": new Response(JSON.stringify(body), { status: 500, headers: { "Content-Type": "application/json" } }) });

		const result = await save(anna);

		expect(result).toMatchObject({ error: { status: 500, data: body } });
	});

	it("fails when the backend fails", async () => {
		const { save } = setup({ "/persistPatient": new Response(null, { status: 500 }) });

		const result = await save(anna);

		expect(result).toHaveProperty("error");
	});

	it("loads the patient list anew after it was saved", async () => {
		const { store, save, requestsTo } = setup({ "/getPatientList": json([anna]), "/persistPatient": new Response(null) });
		await store.dispatch(patientApi.endpoints.getPatientPage.initiate("table=patients"));
		expect(requestsTo("/getPatientList")).toHaveLength(1);

		await save(anna);

		await vi.waitFor(() => expect(requestsTo("/getPatientList")).toHaveLength(2));
	});

	it("loads the patient with this id anew after it was saved", async () => {
		const { store, save, requestsTo } = setup({ "/getPatientList": json([anna]), "/persistPatient": new Response(null) });
		await store.dispatch(patientApi.endpoints.getPatientByPiz.initiate("05687261"));

		await save(anna);

		await vi.waitFor(() => expect(requestsTo("/getPatientList")).toHaveLength(2));
	});

	it("loads the patient list anew after a new patient was saved, but not the patients already loaded", async () => {
		const { store, save, requestsTo } = setup({ "/getPatientList": json([anna]), "/persistPatient": new Response(null) });
		await store.dispatch(patientApi.endpoints.getPatientByPiz.initiate("05687261"));
		await store.dispatch(patientApi.endpoints.getPatientPage.initiate("table=patients"));
		expect(requestsTo("/getPatientList")).toHaveLength(2);

		await save({ ...anna, id: "id-2", primary_hospital_id: "00000002" }, true);

		await vi.waitFor(() => expect(requestsTo("/getPatientList")).toHaveLength(3));
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(requestsTo("/getPatientList")).toHaveLength(3);
	});

	it("loads nothing anew when the backend rejected the patient", async () => {
		const { store, save, requestsTo } = setup({ "/getPatientList": json([anna]), "/persistPatient": new Response(JSON.stringify({ status: 500, code: "patient_persistence_failed", user_message: "no" }), { status: 500, headers: { "Content-Type": "application/json" } }) });
		await store.dispatch(patientApi.endpoints.getPatientPage.initiate("table=patients"));

		await save(anna);
		await new Promise((resolve) => setTimeout(resolve, 50));

		expect(requestsTo("/getPatientList")).toHaveLength(1);
	});
});

describe("the patient API: the search", () => {
	function search(answers: Record<string, FakeAnswer>, text: string) {
		const { connection, requests } = fakeConnection(answers);
		const store = configureStore({
			reducer: { [patientApi.reducerPath]: patientApi.reducer },
			middleware: (getDefault) => getDefault({ thunk: { extraArgument: { connection } } }).concat(patientApi.middleware),
		});
		return { requests, result: store.dispatch(patientApi.endpoints.searchPatients.initiate(text)) };
	}

	it("looks for the text in PIZ, first name, and last name as a partial match, joined by OR, for the first hits", async () => {
		const { requests, result } = search({ "/getPatientList": json([anna]) }, "Mus");
		await result;

		const url = new URL(requests[0]!.url);
		const [table, filter] = url.searchParams.get("query")!.split("&") as [string, string];
		expect(table).toBe("table=patients");
		const { filtering, startrow, endrow } = JSON.parse(atob(filter.replace("filter=", ""))).tablefilterquery.properties;
		expect(filtering.columns).toEqual([
			{ type: "name", table: "patients", pivot: "primary_hospital_id", expression: "contains+Mus" },
			{ type: "name", table: "patients", pivot: "first_name", expression: "contains+Mus" },
			{ type: "name", table: "patients", pivot: "last_name", expression: "contains+Mus" },
		]);
		expect(filtering.conjunctions).toEqual(["OR", "OR"]);
		expect(startrow.minimum).toBe(0);
		expect(endrow.maximum).toBe(100);
	});

	it("returns the patients the backend found", async () => {
		const { data } = await search({ "/getPatientList": json([anna]) }, "Mus").result;

		expect(data).toEqual([anna]);
	});

	it("fails when the backend fails", async () => {
		const { isError } = await search({ "/getPatientList": new Response(null, { status: 500 }) }, "Mus").result;

		expect(isError).toBe(true);
	});
});
