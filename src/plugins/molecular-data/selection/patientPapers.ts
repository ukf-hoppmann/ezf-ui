import type { PatientAnalysis, SnvPatientRef, SnvSelection } from "../types";
import { draftPatientDisplay, patientDisplay, type PatientDisplay } from "../state/patientDisplay";
import { defaultAnalysis } from "./defaultAnalysis";
import type { PatientDraft } from "./draft";

/** What the analyses of a patient are right now. */
export type AnalysesEntry = { status: "pending" } | { status: "failed"; error?: unknown } | { status: "ready"; analyses: PatientAnalysis[] };

/** loaded: as loaded; changed: another analysis is chosen; new: not loaded yet; removing: falls away with the next load. */
export type PaperState = "loaded" | "changed" | "new" | "removing";

/** Everything a view needs of one patient; the view reads nothing else. */
export interface PatientPaperModel {
	patientId: string;
	display: PatientDisplay;
	state: PaperState;
	analyses: AnalysesEntry;
	/** The analysis that is loaded for the patient; `null` for a new patient. */
	loadedAnalysisId: string | null;
	/** The analysis that the next load takes; `null` while there is none to choose. */
	chosenAnalysisId: string | null;
	/** The chosen analysis can be loaded. */
	loadable: boolean;
}

export type BlockReason =
	| { kind: "noChanges" }
	| { kind: "loading" }
	| { kind: "nothingLeft" }
	| { kind: "pending" | "failed" | "notLoadable"; patientIds: string[] };

export type LoadReadiness = { ready: true } | { ready: false; reasons: BlockReason[] };

const pending: AnalysesEntry = { status: "pending" };

function isLoadable(analyses: AnalysesEntry, chosenId: string | null, loadedId: string | null): boolean {
	if (analyses.status !== "ready" || chosenId === null) return false;
	const found = analyses.analyses.find((analysis) => analysis.analysis_id === chosenId);
	if (found) return found.has_snv_data;
	// The loaded analysis counts as loadable even if the list does not contain it.
	return chosenId === loadedId;
}

function loadedPaper(patient: SnvPatientRef, draft: PatientDraft, analyses: AnalysesEntry): PatientPaperModel {
	const chosenAnalysisId = draft.chosen[patient.patient_id] ?? patient.analysis_id;
	const state: PaperState = draft.removed.includes(patient.patient_id) ? "removing" : chosenAnalysisId !== patient.analysis_id ? "changed" : "loaded";
	return {
		patientId: patient.patient_id,
		display: patientDisplay(patient),
		state,
		analyses,
		loadedAnalysisId: patient.analysis_id,
		chosenAnalysisId,
		loadable: isLoadable(analyses, chosenAnalysisId, patient.analysis_id),
	};
}

function newPaper(patient: PatientDraft["added"][number], draft: PatientDraft, analyses: AnalysesEntry): PatientPaperModel {
	const fallback = analyses.status === "ready" ? defaultAnalysis(analyses.analyses)?.analysis_id : undefined;
	const chosenAnalysisId = draft.chosen[patient.patient_id] ?? fallback ?? null;
	return {
		patientId: patient.patient_id,
		display: draftPatientDisplay(patient),
		state: "new",
		analyses,
		loadedAnalysisId: null,
		chosenAnalysisId,
		loadable: isLoadable(analyses, chosenAnalysisId, null),
	};
}

/**
 * The papers of the view: first the loaded patients in the order of the
 * loaded state, then the added ones in the order of adding (those that are
 * loaded by now only once, as loaded). The order is also the order of the
 * `selections`. Removed ids that are not loaded are ignored.
 */
export function patientPapers(loaded: SnvPatientRef[], draft: PatientDraft, analysesByPatient: Record<string, AnalysesEntry>): PatientPaperModel[] {
	const loadedIds = new Set(loaded.map((patient) => patient.patient_id));
	return [
		...loaded.map((patient) => loadedPaper(patient, draft, analysesByPatient[patient.patient_id] ?? pending)),
		...draft.added.filter((patient) => !loadedIds.has(patient.patient_id)).map((patient) => newPaper(patient, draft, analysesByPatient[patient.patient_id] ?? pending)),
	];
}

/** Whether "load changes" is possible, else why not. */
export function loadReadiness(papers: PatientPaperModel[], loading: boolean): LoadReadiness {
	const reasons: BlockReason[] = [];
	const kept = papers.filter((paper) => paper.state !== "removing");
	if (loading) reasons.push({ kind: "loading" });
	if (!papers.some((paper) => paper.state !== "loaded")) reasons.push({ kind: "noChanges" });
	if (papers.length > 0 && kept.length === 0) reasons.push({ kind: "nothingLeft" });
	const ids = (matches: (paper: PatientPaperModel) => boolean) => kept.filter(matches).map((paper) => paper.patientId);
	const blocked: ["pending" | "failed" | "notLoadable", string[]][] = [
		["pending", ids((paper) => paper.analyses.status === "pending")],
		["failed", ids((paper) => paper.analyses.status === "failed")],
		["notLoadable", ids((paper) => paper.analyses.status === "ready" && !paper.loadable)],
	];
	for (const [kind, patientIds] of blocked) if (patientIds.length > 0) reasons.push({ kind, patientIds });
	return reasons.length === 0 ? { ready: true } : { ready: false, reasons };
}

/** The body of the next load: all papers except those being removed, in the order of the papers. */
export function toSelections(papers: PatientPaperModel[]): SnvSelection[] {
	return papers.flatMap((paper) => (paper.state === "removing" || paper.chosenAnalysisId === null ? [] : [{ patient_id: paper.patientId, analysis_id: paper.chosenAnalysisId }]));
}
