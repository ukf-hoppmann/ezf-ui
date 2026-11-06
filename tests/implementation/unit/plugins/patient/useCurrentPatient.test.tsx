import { useState } from "react";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { logging, MemorySink } from "../../../../../src/core";
import { useCurrentPatient } from "../../../../../src/plugins/patient/useCurrentPatient";
import { anna, jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";

function Probe() {
	const current = useCurrentPatient();
	return (
		<span data-testid="probe">
			{current.status}
			{current.status === "found" ? `:${current.patient.last_name}` : ""}
		</span>
	);
}
const shown = () => screen.getByTestId("probe").textContent;
const getPatientList = (...patients: unknown[]) => ({ "/getPatientList": jsonAnswer(patients) });

describe("useCurrentPatient", () => {
	const sink = new MemorySink("useCurrentPatient-test");
	beforeEach(() => logging.addSink(sink, { level: "debug" }));
	afterEach(() => {
		cleanup();
		logging.removeSink(sink.name);
		sink.clear();
	});

	it("is none without a piz, and asks nothing", async () => {
		const { requests } = await renderWithPatient(<Probe />, { location: "/core/overview" });

		expect(shown()).toBe("none");
		expect(requests).toHaveLength(0);
	});

	it("is none for an empty piz", async () => {
		await renderWithPatient(<Probe />, { location: "/core/overview?piz=" });

		expect(shown()).toBe("none");
	});

	it("is loading until the backend answers, then found with the patient", async () => {
		await renderWithPatient(<Probe />, { location: "/core/overview?piz=05687261", answers: getPatientList(anna) });

		expect(shown()).toBe("loading");
		await waitFor(() => expect(shown()).toBe("found:Muster"));
	});

	it("is notFound when no patient has the piz", async () => {
		await renderWithPatient(<Probe />, { location: "/core/overview?piz=1", answers: getPatientList() });

		await waitFor(() => expect(shown()).toBe("notFound"));
	});

	it("is error when several patients have the piz, and logs it", async () => {
		await renderWithPatient(<Probe />, { location: "/core/overview?piz=05687261", answers: getPatientList(anna, { ...anna, id: "id-2" }) });

		await waitFor(() => expect(shown()).toBe("error"));
		expect(sink.entries).toHaveLength(1);
		expect(sink.entries[0]).toMatchObject({ origin: "patient", level: "error", data: { piz: "05687261", count: 2 } });
	});

	it("is error when the backend fails", async () => {
		await renderWithPatient(<Probe />, { location: "/core/overview?piz=1", answers: { "/getPatientList": new Response(null, { status: 404 }) } });

		await waitFor(() => expect(shown()).toBe("error"));
	});

	it("gives the error of the request and a retry when the backend fails", async () => {
		const seen: ReturnType<typeof useCurrentPatient>[] = [];
		function Capture() {
			seen.push(useCurrentPatient());
			return null;
		}
		const latest = () => seen.at(-1);
		await renderWithPatient(<Capture />, { location: "/core/overview?piz=1", answers: { "/getPatientList": new Response(null, { status: 404 }) } });
		await waitFor(() => expect(latest()?.status).toBe("error"));

		expect(latest()).toMatchObject({ status: "error", error: { status: 404 } });
		expect(typeof (latest() as { retry?: unknown }).retry).toBe("function");
	});

	it("gives neither error nor retry for several patients with the piz", async () => {
		const seen: ReturnType<typeof useCurrentPatient>[] = [];
		function Capture() {
			seen.push(useCurrentPatient());
			return null;
		}
		const latest = () => seen.at(-1);
		await renderWithPatient(<Capture />, { location: "/core/overview?piz=05687261", answers: getPatientList(anna, { ...anna, id: "id-2" }) });
		await waitFor(() => expect(latest()?.status).toBe("error"));

		expect(latest()).toEqual({ status: "error" });
	});

	it("asks once for several users of the same piz", async () => {
		const { requests } = await renderWithPatient(
			<>
				<Probe />
				<Probe />
			</>,
			{ location: "/core/overview?piz=05687261", answers: getPatientList(anna) },
		);

		await waitFor(() => expect(screen.getAllByTestId("probe").map((node) => node.textContent)).toEqual(["found:Muster", "found:Muster"]));
		expect(requests).toHaveLength(1);
	});

	it("returns the same object when the component renders again without a change", async () => {
		const seen: unknown[] = [];
		function Collect() {
			const [tick, setTick] = useState(0);
			seen.push(useCurrentPatient());
			return (
				<button data-testid="tick" onClick={() => setTick(tick + 1)}>
					{tick}
				</button>
			);
		}
		await renderWithPatient(<Collect />, { location: "/core/overview?piz=05687261", answers: getPatientList(anna) });
		await waitFor(() => expect((seen.at(-1) as { status: string }).status).toBe("found"));
		const before = seen.at(-1);

		fireEvent.click(screen.getByTestId("tick"));

		expect(screen.getByTestId("tick").textContent).toBe("1");
		expect(seen.at(-1)).toBe(before);
	});
});
