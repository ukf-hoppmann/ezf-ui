import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initI18n } from "../../../../../src/core";
import { molecularDataTestIds as t } from "../../../../../src/plugins/molecular-data";
import de from "../../../../../src/plugins/molecular-data/locales/de.json";
import en from "../../../../../src/plugins/molecular-data/locales/en.json";
import { PatientPapers, type PatientPapersProps } from "../../../../../src/plugins/molecular-data/selection/PatientPapers";
import { loadReadiness, type PatientPaperModel } from "../../../../../src/plugins/molecular-data/selection/patientPapers";
import { configureStore } from "@reduxjs/toolkit";

vi.mock("../../../../../src/plugins/patient", () => ({
	PatientSearch: ({ onPick, disabled, testId }: { onPick: (p: unknown) => void; disabled: boolean; testId: string }) => (
		<button data-testid={testId} disabled={disabled} onClick={() => onPick({ id: "x" })}>
			search
		</button>
	),
}));

afterEach(cleanup);

const model = (id: string, overrides: Partial<PatientPaperModel> = {}): PatientPaperModel => ({
	patientId: id,
	display: { name: `Name ${id}`, piz: null, shortId: id },
	state: "loaded",
	analyses: { status: "ready", analyses: [] },
	loadedAnalysisId: "a",
	chosenAnalysisId: "a",
	loadable: true,
	...overrides,
});

async function show(papers: PatientPaperModel[], overrides: Partial<PatientPapersProps> = {}, lng = "en") {
	const i18n = await initI18n({ lng });
	i18n.addResourceBundle("en", "molecular-data", en);
	i18n.addResourceBundle("de", "molecular-data", de);
	const props: PatientPapersProps = {
		stateStatus: "ready",
		onRetryState: vi.fn(),
		papers,
		summary: papers.length ? { count: papers.filter((paper) => paper.state !== "new").length, loadedAt: "2026-12-03T14:07:00Z" } : null,
		readiness: loadReadiness(papers, false),
		loading: false,
		onAdd: vi.fn(),
		onLoad: vi.fn(),
		onDiscard: vi.fn(),
		onChoose: vi.fn(),
		onRemove: vi.fn(),
		onRestore: vi.fn(),
		onReset: vi.fn(),
		onRetry: vi.fn(),
		...overrides,
	};
	render(
		<I18nextProvider i18n={i18n}>
			<Provider store={configureStore({ reducer: () => ({}) })}>
				<PatientPapers {...props} />
			</Provider>
		</I18nextProvider>,
	);
	return props;
}

describe("PatientPapers", () => {
	it("says nothing is loaded without papers", async () => {
		await show([]);

		expect(screen.getByTestId(t.nothingLoaded).textContent).toBe("Nothing loaded");
		expect(screen.queryByTestId(t.loadChanges)).toBeNull();
	});

	it("shows spinner while the state is asked for and a retry after its failure", async () => {
		const props = await show([], { stateStatus: "error" });

		fireEvent.click(screen.getByTestId(t.loadedStateRetry));

		expect(props.onRetryState).toHaveBeenCalled();
		expect(screen.queryByTestId(t.nothingLoaded)).toBeNull();
	});

	it("summarises loaded patients and changes, and keeps load blocked without changes", async () => {
		await show([model("a"), model("b")]);

		expect(screen.getByText(/Loaded: 2 patients ·/)).toBeTruthy();
		expect(screen.queryByText(/not loaded/)).toBeNull();
		expect((screen.getByTestId(t.loadChanges) as HTMLButtonElement).disabled).toBe(true);
		expect(screen.getByTestId(t.loadBlockedReason).textContent).toBe("No changes to load.");
	});

	it("counts changes, enables loading and loads and discards on click", async () => {
		const props = await show([model("a"), model("b", { state: "new", loadedAnalysisId: null })]);

		expect(screen.getByText("1 change not loaded")).toBeTruthy();
		fireEvent.click(screen.getByTestId(t.loadChanges));
		fireEvent.click(screen.getByTestId(t.discardChanges));

		expect(props.onLoad).toHaveBeenCalled();
		expect(props.onDiscard).toHaveBeenCalled();
		expect(screen.queryByTestId(t.loadBlockedReason)).toBeNull();
		expect(screen.getByText("Loading reloads all patients.")).toBeTruthy();
	});

	it("names the patients that block loading", async () => {
		await show([model("a"), model("b", { state: "new", analyses: { status: "failed" }, loadable: false })]);

		expect(screen.getByTestId(t.loadBlockedReason).textContent).toBe("The analyses could not be fetched: Name b.");
	});

	it("shows the progress and locks while loading", async () => {
		const papers = [model("a"), model("b", { state: "new" })];
		await show(papers, { loading: true, readiness: loadReadiness(papers, true) });

		expect(screen.getByTestId(t.loadProgress)).toBeTruthy();
		expect((screen.getByTestId(t.patientSearch) as HTMLButtonElement).disabled).toBe(true);
		expect(screen.getByTestId(t.loadBlockedReason).textContent).toBe("A load is running.");
	});

	it("shows head row and one paper per patient in the given order", async () => {
		await show([model("b"), model("a")]);

		expect(screen.getAllByTestId(/^molecular-data\.paper\.[ab]$/).map((element) => element.dataset.testid)).toEqual(["molecular-data.paper.b", "molecular-data.paper.a"]);
	});

	it("adds a picked patient", async () => {
		const props = await show([model("a")]);

		fireEvent.click(screen.getByTestId(t.patientSearch));

		expect(props.onAdd).toHaveBeenCalledWith({ id: "x" });
	});
});
