import { cleanup, fireEvent, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePatientPageLoader } from "../../../../../src/plugins/patient/usePatientPageLoader";
import type { Patient } from "../../../../../src/plugins/patient/types";
import type { Page, TableRequest } from "../../../../../src/shared";
import { createStandardAdapter } from "../../../../../src/shared";
import { anna, jsonAnswer, renderWithPatient } from "../../../../helpers/patientHost";

const adapter = createStandardAdapter({ table: "patients" });
const columns = [
	{ id: "last_name", type: "text" },
	{ id: "primary_hospital_id", type: "text" },
] as const;
const request: TableRequest = {
	rows: { startRow: 0, endRow: 100 },
	sort: [{ columnId: "last_name", direction: "asc" }],
	filters: { primary_hospital_id: { operator: "startsWith", value: "056" } },
};

/** Calls the loader once and hands over what it delivers. */
function Probe({ onResult, onError }: { onResult: (page: Page<Patient>) => void; onError?: (error: unknown) => void }) {
	const load = usePatientPageLoader();
	useEffect(() => {
		load(adapter.translate(request, columns)).then(onResult, onError);
		// The loader is called once per mount.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
	return null;
}

const queryOf = (url: string) => new URL(url).searchParams.get("query")!;

afterEach(cleanup);

describe("usePatientPageLoader", () => {
	it("delivers the rows of the page and the number of all matching patients", async () => {
		const onResult = vi.fn();
		await renderWithPatient(<Probe onResult={onResult} />, {
			answers: { "/getPatientList": jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(250) },
		});

		await waitFor(() => expect(onResult).toHaveBeenCalledWith({ rows: [anna], total: 250 }));
	});

	it("asks getPatientList for the rows and getTableRowCount for the number, each with its own query", async () => {
		const onResult = vi.fn();
		const { requests } = await renderWithPatient(<Probe onResult={onResult} />, {
			answers: { "/getPatientList": jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(1) },
		});
		await waitFor(() => expect(onResult).toHaveBeenCalled());

		const { rows, count } = adapter.translate(request, columns);
		const byPath = Object.fromEntries(requests.map((r) => [new URL(r.url).pathname, queryOf(r.url)]));
		expect(byPath["/getPatientList"]).toBe(rows);
		expect(byPath["/getTableRowCount"]).toBe(count);
	});

	it("fails when the backend fails, so the table can show the block as failed", async () => {
		const onResult = vi.fn();
		const onError = vi.fn();
		await renderWithPatient(<Probe onResult={onResult} onError={onError} />, {
			answers: { "/getPatientList": new Response(null, { status: 500 }), "/getTableRowCount": jsonAnswer(1) },
		});

		await waitFor(() => expect(onError).toHaveBeenCalled());
		expect(onResult).not.toHaveBeenCalled();
	});

	it("stays the same function over renderings, so the table is not built anew", async () => {
		const seen = new Set<unknown>();
		function Collect() {
			const [renders, setRenders] = useState(0);
			seen.add(usePatientPageLoader());
			return (
				<button data-testid="again" onClick={() => setRenders(renders + 1)}>
					{renders}
				</button>
			);
		}
		const { getByTestId } = await renderWithPatient(<Collect />);

		fireEvent.click(getByTestId("again"));
		fireEvent.click(getByTestId("again"));
		await waitFor(() => expect(getByTestId("again").textContent).toBe("2"));
		expect(seen.size).toBe(1);
	});
});
