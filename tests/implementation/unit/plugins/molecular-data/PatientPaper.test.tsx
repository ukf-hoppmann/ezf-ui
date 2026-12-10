import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initI18n } from "../../../../../src/core";
import { molecularDataTestIds as t } from "../../../../../src/plugins/molecular-data";
import { PatientPaper } from "../../../../../src/plugins/molecular-data/selection/PatientPaper";
import { paperColumns } from "../../../../../src/plugins/molecular-data/selection/paperColumns";
import type { PatientPaperModel } from "../../../../../src/plugins/molecular-data/selection/patientPapers";
import type { PatientAnalysis } from "../../../../../src/plugins/molecular-data/types";
import de from "../../../../../src/plugins/molecular-data/locales/de.json";
import en from "../../../../../src/plugins/molecular-data/locales/en.json";
import fr from "../../../../../src/plugins/molecular-data/locales/fr.json";

afterEach(cleanup);

const analysis = (id: string, overrides: Partial<PatientAnalysis> = {}): PatientAnalysis => ({
	analysis_id: id,
	created_at: "2026-11-03T10:12:00",
	start_of_analysis: "2026-11-01T08:00:00",
	date_of_report: null,
	pipeline: { name: "exome", version: "2.1" },
	reference_genome: { name: "GRCh38" },
	samples: [
		{ sample_id: "s1", sample_type: "germline", tissue_type: "blood", tumor_cell_content: null },
		{ sample_id: "s2", sample_type: "tumor", tissue_type: "lung", tumor_cell_content: 60.0 },
	],
	has_snv_data: true,
	...overrides,
});

const paper = (overrides: Partial<PatientPaperModel> = {}): PatientPaperModel => ({
	patientId: "p1",
	display: { name: "Anna Muster", piz: "05687261", shortId: "p1" },
	state: "loaded",
	analyses: { status: "ready", analyses: [analysis("a1"), analysis("a2", { has_snv_data: false, start_of_analysis: null })] },
	loadedAnalysisId: "a1",
	chosenAnalysisId: "a1",
	loadable: true,
	...overrides,
});

const handlers = () => ({ onChoose: vi.fn(), onRemove: vi.fn(), onRestore: vi.fn(), onReset: vi.fn(), onRetry: vi.fn() });

async function show(model: PatientPaperModel, loading = false, lng = "en") {
	const i18n = await initI18n({ lng });
	i18n.addResourceBundle("en", "molecular-data", en);
	i18n.addResourceBundle("de", "molecular-data", de);
	i18n.addResourceBundle("fr", "molecular-data", fr);
	const h = handlers();
	render(
		<I18nextProvider i18n={i18n}>
			<PatientPaper paper={model} loading={loading} {...h} />
		</I18nextProvider>,
	);
	return h;
}

describe("PatientPaper: columns", () => {
	it("lists patient, status, date, pipeline, genome, samples and remove, in this order", () => {
		expect(paperColumns.map((column) => column.id)).toEqual(["patient", "status", "date", "pipeline", "genome", "samples", "remove"]);
		expect(paperColumns.map((column) => column.headerKey)).toEqual([
			"papers.column.patient",
			"papers.column.status",
			"papers.column.date",
			"papers.column.pipeline",
			"papers.column.genome",
			"papers.column.samples",
			"papers.column.remove",
		]);
	});

	it.each([de, en, fr])("has a head text for every column in every language", (texts) => {
		for (const column of paperColumns) expect((texts.papers.column as Record<string, string>)[column.id]).toBeTruthy();
	});

	it("shows name, PIZ, pipeline, genome and samples of the chosen analysis", async () => {
		await show(paper());

		const row = screen.getByTestId(t.paper("p1"));
		expect(within(row).getByText("Anna Muster")).toBeTruthy();
		expect(within(row).getByText("PIZ 05687261")).toBeTruthy();
		expect(within(row).getByText("exome 2.1")).toBeTruthy();
		expect(within(row).getByText("GRCh38")).toBeTruthy();
		expect(within(row).getByText("germline (blood) · tumor (lung, 60 %)")).toBeTruthy();
	});

	it("shows the short id when the patient has no name, and dashes when the analysis is not in the list", async () => {
		await show(paper({ display: { name: null, piz: null, shortId: "abcd1234" }, analyses: { status: "ready", analyses: [] }, chosenAnalysisId: "a1-long-analysis-id" }));

		const row = screen.getByTestId(t.paper("p1"));
		expect(within(row).getByText("abcd1234")).toBeTruthy();
		expect(within(row).getAllByText("–").length).toBeGreaterThanOrEqual(3);
		expect(within(row).getByRole("combobox").textContent).toBe("a1-long-");
	});
});

describe("PatientPaper: states", () => {
	it.each([
		["loaded", {}, "Loaded"],
		["changed", { state: "changed", chosenAnalysisId: "a3" }, "Changed"],
		["new", { state: "new", loadedAnalysisId: null }, "New"],
		["removing", { state: "removing" }, "Being removed"],
	] as const)("labels the state %s", async (_name, overrides, label) => {
		await show(paper({ ...overrides, analyses: { status: "ready", analyses: [analysis("a1"), analysis("a3")] } } as Partial<PatientPaperModel>));

		expect(screen.getByTestId(t.paperStatus("p1")).textContent).toBe(label);
	});

	it("labels a new patient without loadable analysis as not loadable and says why", async () => {
		await show(paper({ state: "new", loadedAnalysisId: null, chosenAnalysisId: null, loadable: false, analyses: { status: "ready", analyses: [analysis("a2", { has_snv_data: false })] } }));

		expect(screen.getByTestId(t.paperStatus("p1")).textContent).toBe("Not loadable");
		expect(screen.getByText("No analysis with SNV data available. Please remove the patient to be able to load.")).toBeTruthy();
	});

	it("labels every paper as loading while a load runs and locks it", async () => {
		await show(paper(), true);

		expect(screen.getByTestId(t.paperStatus("p1")).textContent).toBe("Loading");
		expect((screen.getByTestId(t.paperRemove("p1")) as HTMLButtonElement).disabled).toBe(true);
		expect(within(screen.getByTestId(t.paperAnalysis("p1"))).getByRole("combobox").getAttribute("aria-disabled")).toBe("true");
	});

	it("shows a spinner instead of the details while the analyses are asked for", async () => {
		await show(paper({ analyses: { status: "pending" } }));

		expect(screen.getByTestId(t.paper("p1") + ".loading")).toBeTruthy();
		expect(screen.queryByTestId(t.paperAnalysis("p1"))).toBeNull();
		expect(screen.getByText("Anna Muster")).toBeTruthy();
	});

	it("shows only a retry button after a failure, and retry asks again", async () => {
		const h = await show(paper({ analyses: { status: "failed" } }));

		fireEvent.click(screen.getByTestId(t.paperRetry("p1")));

		expect(h.onRetry).toHaveBeenCalledWith("p1");
		expect(screen.queryByTestId(t.paperAnalysis("p1"))).toBeNull();
	});

	it("keeps a loaded paper loaded when its analysis is missing in the list", async () => {
		await show(paper({ analyses: { status: "ready", analyses: [analysis("other")] }, chosenAnalysisId: "a1", loadedAnalysisId: "a1" }));

		expect(screen.getByTestId(t.paperStatus("p1")).textContent).toBe("Loaded");
	});
});

describe("PatientPaper: actions", () => {
	it("chooses another analysis from the list; one without SNV data cannot be chosen", async () => {
		const h = await show(paper({ analyses: { status: "ready", analyses: [analysis("a1"), analysis("a2", { has_snv_data: false }), analysis("a3")] } }));

		fireEvent.mouseDown(within(screen.getByTestId(t.paperAnalysis("p1"))).getByRole("combobox"));
		const options = screen.getAllByRole("option");
		expect(options).toHaveLength(3);
		expect(options[0]!.textContent).toBe("Nov 1, 2026 · exome 2.1 · GRCh38 · germline (blood) · tumor (lung, 60 %) (loaded)");
		expect(options[1]!.textContent).toContain("no SNV data");
		expect(options[1]!.getAttribute("aria-disabled")).toBe("true");
		fireEvent.click(options[2]!);

		expect(h.onChoose).toHaveBeenCalledWith("p1", "a3");
	});

	it("explains a changed choice and resets it", async () => {
		const h = await show(paper({ state: "changed", chosenAnalysisId: "a3", analyses: { status: "ready", analyses: [analysis("a1"), analysis("a3")] } }));

		expect(screen.getByText(/The loaded analysis is from Nov 1, 2026/)).toBeTruthy();
		fireEvent.click(screen.getByTestId(t.paperReset("p1")));

		expect(h.onReset).toHaveBeenCalledWith("p1");
	});

	it("strikes through a paper that is being removed and offers undo", async () => {
		const h = await show(paper({ state: "removing" }));

		expect(screen.getByText("Anna Muster").getAttribute("class")).toBeTruthy();
		expect(getComputedStyle(screen.getByText("Anna Muster")).textDecoration).toContain("line-through");
		expect(screen.getByText(/Drops out with the next load/)).toBeTruthy();
		fireEvent.click(screen.getByTestId(t.paperRestore("p1")));

		expect(h.onRestore).toHaveBeenCalledWith("p1");
		expect((screen.getByTestId(t.paperRemove("p1")) as HTMLButtonElement).disabled).toBe(true);
	});

	it("removes with the X", async () => {
		const h = await show(paper());

		fireEvent.click(screen.getByTestId(t.paperRemove("p1")));

		expect(h.onRemove).toHaveBeenCalledWith("p1");
	});
});
