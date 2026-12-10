import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useReportRequestError } from "../../../core";
import type { Patient } from "../../patient";
import { useLoadPatients } from "../loading/useLoadPatients";
import { useGetSnvStateQuery } from "../api";
import { useLoadedState } from "../state/useLoadedState";
import type { PatientPapersProps } from "./PatientPapers";
import { loadReadiness, patientPapers, toSelections } from "./patientPapers";
import { usePatientAnalyses } from "./usePatientAnalyses";
import { usePatientDraft } from "./usePatientDraft";

const noPatients: never[] = [];

/**
 * Joins what the section "Patients" shows: the loaded state, the draft, the
 * analyses of all patients and the load. It reports errors through the core
 * (the failed state and each failed query of analyses, once, as banners) and
 * hands the view the model `patientPapers` and the actions; the view reads
 * nothing else. After a failed load the draft stays. After a successful one
 * it is emptied only when the loaded state shows the new data (its generation
 * is reached, or the state was asked for anew after the load and holds
 * nothing); until then the papers stay locked, so a patient does not vanish
 * for a moment between the answer of the load and the new state.
 */
export function usePatientPapersView(): PatientPapersProps {
	const { t } = useTranslation("molecular-data");
	const reportRequestError = useReportRequestError();
	const state = useLoadedState();
	const { draft, add, remove, choose, reset, restore, discard } = usePatientDraft();

	const loadedPatients = state.status === "loaded" ? state.patients : noPatients;
	const patientIds = useMemo(() => [...loadedPatients.map((patient) => patient.patient_id), ...draft.added.map((patient) => patient.patient_id)], [loadedPatients, draft.added]);
	const analyses = usePatientAnalyses(patientIds);
	const papers = useMemo(() => patientPapers(loadedPatients, draft, analyses.byPatient), [loadedPatients, draft, analyses.byPatient]);
	const { load, loading: ownLoading } = useLoadPatients({ onAnalysisError: analyses.refetchAll });
	const stateQuery = useGetSnvStateQuery(undefined);
	const stampRef = useRef(stateQuery.fulfilledTimeStamp);
	const stamp = stateQuery.fulfilledTimeStamp;
	useEffect(() => {
		stampRef.current = stamp;
	}, [stamp]);
	/** Set after a successful load until the loaded state shows its data. */
	const [awaiting, setAwaiting] = useState<{ generation: number; stamp: number | undefined } | null>(null);
	const loading = ownLoading || awaiting !== null || ((state.status === "loaded" || state.status === "none") && state.loading);
	const readiness = useMemo(() => loadReadiness(papers, loading), [papers, loading]);

	// A failed request of the state: one banner per failure.
	const stateFailure = state.status === "error" ? state.error : undefined;
	useEffect(() => {
		if (stateFailure === undefined) return;
		void reportRequestError(stateFailure, { display: "banner", action: "load-snv-state", message: "loading the loaded state failed", userMessage: t("state.failed") });
	}, [stateFailure, reportRequestError, t]);

	// A failed query of analyses: one banner per failure and patient.
	const reported = useRef(new Set<unknown>());
	useEffect(() => {
		for (const paper of papers) {
			if (paper.analyses.status !== "failed" || reported.current.has(paper.analyses.error)) continue;
			reported.current.add(paper.analyses.error);
			void reportRequestError(paper.analyses.error, {
				display: "banner",
				action: "load-patient-analyses",
				message: "loading the analyses of a patient failed",
				userMessage: t("analyses.failed"),
			});
		}
	}, [papers, reportRequestError, t]);

	const onChoose = useCallback(
		(patientId: string, analysisId: string) => {
			const paper = papers.find((candidate) => candidate.patientId === patientId);
			if (paper?.loadedAnalysisId === analysisId) reset(patientId);
			else choose(patientId, analysisId);
		},
		[papers, choose, reset],
	);
	const onAdd = useCallback(
		(patient: Patient) => add({ patient_id: patient.id, first_name: patient.first_name, last_name: patient.last_name, primary_hospital_id: patient.primary_hospital_id }),
		[add],
	);
	const onLoad = useCallback(async () => {
		const generation = await load(toSelections(papers));
		if (generation !== undefined) setAwaiting({ generation, stamp: stampRef.current });
	}, [load, papers]);

	// The state shows the loaded data: now the draft can go.
	const stateSettled = !stateQuery.isFetching && stateQuery.fulfilledTimeStamp !== awaiting?.stamp;
	const reached = awaiting !== null && ((state.status === "loaded" && state.generation >= awaiting.generation) || (state.status === "none" && stateSettled));
	if (reached) setAwaiting(null);
	const wasAwaiting = useRef(false);
	useEffect(() => {
		if (awaiting !== null) wasAwaiting.current = true;
		else if (wasAwaiting.current) {
			wasAwaiting.current = false;
			discard();
		}
	}, [awaiting, discard]);

	return {
		stateStatus: state.status === "pending" ? "pending" : state.status === "error" ? "error" : "ready",
		onRetryState: state.status === "error" ? state.retry : () => undefined,
		papers,
		summary: state.status === "loaded" ? { count: state.patients.length, loadedAt: state.loaded_at } : null,
		readiness,
		loading,
		onAdd,
		onLoad,
		onDiscard: discard,
		onChoose,
		onRemove: remove,
		onRestore: restore,
		onReset: reset,
		onRetry: analyses.retry,
	};
}
