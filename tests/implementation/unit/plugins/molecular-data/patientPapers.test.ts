import { describe, expect, it } from "vitest";
import { emptyDraft, type PatientDraft } from "../../../../../src/plugins/molecular-data/selection/draft";
import { loadReadiness, patientPapers, toSelections, type AnalysesEntry, type PatientPaperModel } from "../../../../../src/plugins/molecular-data/selection/patientPapers";
import type { PatientAnalysis, SnvPatientRef } from "../../../../../src/plugins/molecular-data/types";

const analysis = (analysis_id: string, has_snv_data = true): PatientAnalysis => ({
	analysis_id,
	created_at: null,
	start_of_analysis: null,
	date_of_report: null,
	pipeline: null,
	reference_genome: null,
	samples: [],
	has_snv_data,
});
const ready = (...analyses: PatientAnalysis[]): AnalysesEntry => ({ status: "ready", analyses });
const loadedPatient = (patient_id: string, analysis_id: string): SnvPatientRef => ({ patient_id, analysis_id, first_name: "F" + patient_id, last_name: "L" + patient_id, primary_hospital_id: "PIZ" + patient_id });
const draftOf = (overrides: Partial<PatientDraft>): PatientDraft => ({ ...emptyDraft(), ...overrides });
const added = (patient_id: string) => ({ patient_id, first_name: "N" + patient_id, last_name: "M" + patient_id, primary_hospital_id: "P" + patient_id });
const byId = (papers: PatientPaperModel[], id: string) => papers.find((paper) => paper.patientId === id)!;

describe("patientPapers of loaded patients", () => {
	const loaded = [loadedPatient("a", "a1"), loadedPatient("b", "b1")];
	const analyses = { a: ready(analysis("a1"), analysis("a2")), b: ready(analysis("b1")) };

	it("shows an unchanged loaded patient as loaded, in the order of the loaded state", () => {
		const papers = patientPapers(loaded, emptyDraft(), analyses);

		expect(papers.map((paper) => paper.patientId)).toEqual(["a", "b"]);
		expect(byId(papers, "a")).toMatchObject({ state: "loaded", loadedAnalysisId: "a1", chosenAnalysisId: "a1", loadable: true, display: { name: "Fa La", piz: "PIZa" } });
	});

	it("shows a different choice as changed", () => {
		const papers = patientPapers(loaded, draftOf({ chosen: { a: "a2" } }), analyses);

		expect(byId(papers, "a")).toMatchObject({ state: "changed", loadedAnalysisId: "a1", chosenAnalysisId: "a2", loadable: true });
	});

	it("shows a choice equal to the loaded analysis as loaded", () => {
		expect(byId(patientPapers(loaded, draftOf({ chosen: { a: "a1" } }), analyses), "a").state).toBe("loaded");
	});

	it("shows a patient marked as removed as removing, also with a different choice", () => {
		const papers = patientPapers(loaded, draftOf({ removed: ["a"], chosen: { a: "a2" } }), analyses);

		expect(byId(papers, "a").state).toBe("removing");
		expect(byId(papers, "b").state).toBe("loaded");
	});

	it("ignores removed ids that are not loaded", () => {
		const papers = patientPapers(loaded, draftOf({ removed: ["x"] }), analyses);

		expect(papers.map((paper) => paper.patientId)).toEqual(["a", "b"]);
	});

	it("is pending or failed without a list of analyses, and not loadable", () => {
		const none = patientPapers(loaded, emptyDraft(), {});
		const failed = patientPapers(loaded, emptyDraft(), { a: { status: "failed" } });

		expect(byId(none, "a")).toMatchObject({ analyses: { status: "pending" }, loadable: false, state: "loaded" });
		expect(byId(failed, "a")).toMatchObject({ analyses: { status: "failed" }, loadable: false });
	});

	it("takes the loaded analysis as loadable when the list does not contain it", () => {
		const papers = patientPapers(loaded, emptyDraft(), { a: ready(analysis("other")), b: ready() });

		expect(byId(papers, "a")).toMatchObject({ state: "loaded", loadable: true, chosenAnalysisId: "a1" });
		expect(byId(papers, "b").loadable).toBe(true);
	});

	it("does not take a changed choice that is missing from the list or has no SNV data as loadable", () => {
		const missing = patientPapers(loaded, draftOf({ chosen: { a: "zzz" } }), analyses);
		const noData = patientPapers(loaded, draftOf({ chosen: { a: "a2" } }), { ...analyses, a: ready(analysis("a1"), analysis("a2", false)) });

		expect(byId(missing, "a")).toMatchObject({ state: "changed", loadable: false });
		expect(byId(noData, "a")).toMatchObject({ state: "changed", loadable: false });
	});
});

describe("patientPapers of added patients", () => {
	it("appends added patients after the loaded ones in the order of adding, as new", () => {
		const papers = patientPapers([loadedPatient("a", "a1")], draftOf({ added: [added("n2"), added("n1")] }), { a: ready(analysis("a1")), n1: ready(analysis("x")), n2: ready(analysis("y")) });

		expect(papers.map((paper) => paper.patientId)).toEqual(["a", "n2", "n1"]);
		expect(byId(papers, "n2")).toMatchObject({ state: "new", loadedAnalysisId: null, chosenAnalysisId: "y", loadable: true, display: { name: "Nn2 Mn2", piz: "Pn2" } });
	});

	it("preselects the first analysis with SNV data", () => {
		const papers = patientPapers([], draftOf({ added: [added("n")] }), { n: ready(analysis("x", false), analysis("y"), analysis("z")) });

		expect(byId(papers, "n").chosenAnalysisId).toBe("y");
	});

	it("takes the chosen analysis over the default", () => {
		const papers = patientPapers([], draftOf({ added: [added("n")], chosen: { n: "z" } }), { n: ready(analysis("y"), analysis("z")) });

		expect(byId(papers, "n")).toMatchObject({ chosenAnalysisId: "z", loadable: true });
	});

	it("is not loadable without an analysis with SNV data", () => {
		const empty = patientPapers([], draftOf({ added: [added("n")] }), { n: ready() });
		const noData = patientPapers([], draftOf({ added: [added("n")] }), { n: ready(analysis("x", false)) });

		expect(byId(empty, "n")).toMatchObject({ state: "new", chosenAnalysisId: null, loadable: false });
		expect(byId(noData, "n")).toMatchObject({ state: "new", chosenAnalysisId: null, loadable: false });
	});

	it("has no choice and is not loadable while the analyses are pending or failed", () => {
		const pending = patientPapers([], draftOf({ added: [added("n")] }), {});
		const failed = patientPapers([], draftOf({ added: [added("n")] }), { n: { status: "failed" } });

		expect(byId(pending, "n")).toMatchObject({ analyses: { status: "pending" }, chosenAnalysisId: null, loadable: false });
		expect(byId(failed, "n")).toMatchObject({ analyses: { status: "failed" }, loadable: false });
	});

	it("does not take a choice that is not in the list as loadable", () => {
		const papers = patientPapers([], draftOf({ added: [added("n")], chosen: { n: "gone" } }), { n: ready(analysis("y")) });

		expect(byId(papers, "n")).toMatchObject({ chosenAnalysisId: "gone", loadable: false });
	});

	it("shows an added patient that has been loaded in the meantime as loaded or changed, once", () => {
		const loaded = [loadedPatient("n", "y")];
		const analyses = { n: ready(analysis("x"), analysis("y")) };

		const same = patientPapers(loaded, draftOf({ added: [added("n")], chosen: { n: "y" } }), analyses);
		const other = patientPapers(loaded, draftOf({ added: [added("n")], chosen: { n: "x" } }), analyses);
		const dflt = patientPapers(loaded, draftOf({ added: [added("n")] }), analyses);

		expect(same).toHaveLength(1);
		expect(same[0]).toMatchObject({ state: "loaded", display: { name: "Fn Ln" } });
		expect(other[0]).toMatchObject({ state: "changed", chosenAnalysisId: "x" });
		expect(dflt[0]).toMatchObject({ state: "loaded", chosenAnalysisId: "y" });
	});

	it("follows a change of the loaded state: a chosen analysis that is now loaded gives loaded", () => {
		const draft = draftOf({ chosen: { a: "a2" } });
		const analyses = { a: ready(analysis("a1"), analysis("a2")) };

		expect(patientPapers([loadedPatient("a", "a1")], draft, analyses)[0]!.state).toBe("changed");
		expect(patientPapers([loadedPatient("a", "a2")], draft, analyses)[0]!.state).toBe("loaded");
	});

	it("drops removing for a patient that is no longer loaded", () => {
		expect(patientPapers([], draftOf({ removed: ["a"] }), {})).toEqual([]);
	});
});

const paperWith = (state: PatientPaperModel["state"], patientId: string, overrides: Partial<PatientPaperModel> = {}): PatientPaperModel => ({
	patientId,
	display: { name: null, piz: null, shortId: patientId },
	state,
	analyses: ready(),
	loadedAnalysisId: state === "new" ? null : "l-" + patientId,
	chosenAnalysisId: "c-" + patientId,
	loadable: true,
	...overrides,
});

describe("loadReadiness", () => {
	it("is ready with a change and nothing blocking", () => {
		expect(loadReadiness([paperWith("loaded", "a"), paperWith("new", "b")], false)).toEqual({ ready: true });
		expect(loadReadiness([paperWith("changed", "a")], false)).toEqual({ ready: true });
		expect(loadReadiness([paperWith("loaded", "a"), paperWith("removing", "b")], false)).toEqual({ ready: true });
	});

	it("blocks while a load runs", () => {
		expect(loadReadiness([paperWith("new", "a")], true)).toEqual({ ready: false, reasons: [{ kind: "loading" }] });
	});

	it("blocks without changes", () => {
		expect(loadReadiness([paperWith("loaded", "a")], false)).toEqual({ ready: false, reasons: [{ kind: "noChanges" }] });
		expect(loadReadiness([], false)).toEqual({ ready: false, reasons: [{ kind: "noChanges" }] });
	});

	it("blocks when everything is to be removed", () => {
		expect(loadReadiness([paperWith("removing", "a"), paperWith("removing", "b")], false)).toEqual({ ready: false, reasons: [{ kind: "nothingLeft" }] });
	});

	it("names the patients that are pending, failed, or not loadable", () => {
		const papers = [
			paperWith("new", "p1", { analyses: { status: "pending" }, loadable: false, chosenAnalysisId: null }),
			paperWith("loaded", "p2", { analyses: { status: "failed" }, loadable: false }),
			paperWith("new", "p3", { analyses: { status: "failed" }, loadable: false, chosenAnalysisId: null }),
			paperWith("new", "p4", { loadable: false, chosenAnalysisId: null }),
			paperWith("changed", "p5", { loadable: false }),
			paperWith("loaded", "p6"),
		];

		expect(loadReadiness(papers, false)).toEqual({
			ready: false,
			reasons: [
				{ kind: "pending", patientIds: ["p1"] },
				{ kind: "failed", patientIds: ["p2", "p3"] },
				{ kind: "notLoadable", patientIds: ["p4", "p5"] },
			],
		});
	});

	it("does not count papers that are being removed", () => {
		const papers = [paperWith("removing", "p1", { analyses: { status: "failed" }, loadable: false }), paperWith("new", "p2")];

		expect(loadReadiness(papers, false)).toEqual({ ready: true });
	});

	it("collects several reasons", () => {
		const papers = [paperWith("new", "p1", { loadable: false, chosenAnalysisId: null })];

		expect(loadReadiness(papers, true)).toEqual({ ready: false, reasons: [{ kind: "loading" }, { kind: "notLoadable", patientIds: ["p1"] }] });
	});
});

describe("toSelections", () => {
	it("gives the pairs of all papers except those being removed, in the order of the papers", () => {
		const papers = [paperWith("loaded", "a"), paperWith("removing", "b"), paperWith("changed", "c", { chosenAnalysisId: "c2" }), paperWith("new", "d")];

		expect(toSelections(papers)).toEqual([
			{ patient_id: "a", analysis_id: "c-a" },
			{ patient_id: "c", analysis_id: "c2" },
			{ patient_id: "d", analysis_id: "c-d" },
		]);
	});

	it("is empty without papers", () => {
		expect(toSelections([])).toEqual([]);
	});
});
