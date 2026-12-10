import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { createAppStore, initI18n, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { usePatientAnalyses } from "../../../../../src/plugins/molecular-data/selection/usePatientAnalyses";
import type { PatientAnalyses } from "../../../../../src/plugins/molecular-data/types";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const config: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true } } } };

const analysesOf = (patient_id: string): PatientAnalyses => ({
	patient_id,
	analyses: [{ analysis_id: "an-" + patient_id, created_at: null, start_of_analysis: null, date_of_report: null, pipeline: null, reference_genome: null, samples: [], has_snv_data: true }],
});

const latest: { controls?: ReturnType<typeof usePatientAnalyses> } = {};
function Probe({ ids }: { ids: string[] }) {
	const controls = usePatientAnalyses(ids);
	useEffect(() => {
		latest.controls = controls;
	});
	return (
		<ul>
			{Object.entries(controls.byPatient).map(([id, entry]) => (
				<li key={id} data-testid={"entry-" + id}>
					{entry.status === "ready" ? "ready:" + entry.analyses.map((analysis) => analysis.analysis_id).join(",") : entry.status}
				</li>
			))}
		</ul>
	);
}

async function start(failing: Set<string>) {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection({
		"/getPatientAnalyses": (request) => {
			const id = new URL(request.url).searchParams.get("patient_id")!;
			if (failing.has(id)) return new Response(null, { status: 500 });
			return jsonAnswer(analysesOf(id));
		},
	});
	const store = createAppStore({ registry, connection: backend.connection });
	const view = (ids: string[]) => (
		<StoreProvider store={store}>
			<Probe ids={ids} />
		</StoreProvider>
	);
	return { backend, view };
}

const entry = (id: string) => screen.getByTestId("entry-" + id).textContent;
const callsFor = (requests: Request[], id: string) => requests.filter((request) => new URL(request.url).searchParams.get("patient_id") === id).length;

describe("usePatientAnalyses", () => {
	afterEach(cleanup);

	it("asks for each patient once, in parallel, and reports one failure without touching the other", async () => {
		const { backend, view } = await start(new Set(["b"]));

		await act(async () => void render(view(["a", "b"])));

		expect(entry("a")).toBe("pending");
		await waitFor(() => expect(entry("a")).toBe("ready:an-a"));
		await waitFor(() => expect(entry("b")).toBe("failed"));
		expect(callsFor(backend.requests, "a")).toBe(1);
		expect(callsFor(backend.requests, "b")).toBe(1);
	});

	it("asks the failed patient again on retry and nobody else", async () => {
		const failing = new Set(["b"]);
		const { backend, view } = await start(failing);
		await act(async () => void render(view(["a", "b"])));
		await waitFor(() => expect(entry("b")).toBe("failed"));
		failing.clear();

		await act(async () => latest.controls!.retry("b"));

		await waitFor(() => expect(entry("b")).toBe("ready:an-b"));
		expect(callsFor(backend.requests, "b")).toBe(2);
		expect(callsFor(backend.requests, "a")).toBe(1);
	});

	it("asks for all patients again on refetchAll", async () => {
		const { backend, view } = await start(new Set());
		await act(async () => void render(view(["a", "b"])));
		await waitFor(() => expect(entry("b")).toBe("ready:an-b"));

		await act(async () => latest.controls!.refetchAll());

		await waitFor(() => expect(callsFor(backend.requests, "a")).toBe(2));
		await waitFor(() => expect(callsFor(backend.requests, "b")).toBe(2));
		await waitFor(() => expect(entry("a")).toBe("ready:an-a"));
	});

	it("follows the list of ids: a new id is asked for, a dropped one disappears, a known one is not asked again", async () => {
		const { backend, view } = await start(new Set());
		let rendered!: ReturnType<typeof render>;
		await act(async () => void (rendered = render(view(["a"]))));
		await waitFor(() => expect(entry("a")).toBe("ready:an-a"));

		await act(async () => rendered.rerender(view(["a", "c"])));
		await waitFor(() => expect(entry("c")).toBe("ready:an-c"));
		await act(async () => rendered.rerender(view(["c"])));

		expect(screen.queryByTestId("entry-a")).toBeNull();
		expect(callsFor(backend.requests, "a")).toBe(1);
		expect(callsFor(backend.requests, "c")).toBe(1);
	});

	it("does not ask again when the same ids come in a new array", async () => {
		const { backend, view } = await start(new Set());
		let rendered!: ReturnType<typeof render>;
		await act(async () => void (rendered = render(view(["a"]))));
		await waitFor(() => expect(entry("a")).toBe("ready:an-a"));

		await act(async () => rendered.rerender(view(["a"])));

		expect(callsFor(backend.requests, "a")).toBe(1);
	});
});
