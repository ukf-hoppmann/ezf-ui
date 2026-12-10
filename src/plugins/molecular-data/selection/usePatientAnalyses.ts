import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppDispatch, useAppSelector, type AppState } from "../../../core";
import { molecularDataApi } from "../api";
import type { AnalysesEntry } from "./patientPapers";

const endpoint = molecularDataApi.endpoints.getPatientAnalyses;
type Subscription = ReturnType<ReturnType<typeof endpoint.initiate>>;
type QueryState = ReturnType<ReturnType<typeof endpoint.select>>;
/** The compartment of the API cache that the endpoint selectors read. */
type ApiState = Parameters<ReturnType<typeof endpoint.select>>[0];

export interface PatientAnalysesControls {
	byPatient: Record<string, AnalysesEntry>;
	/** Asks again for one patient (after a failure). */
	retry: (patientId: string) => void;
	/** Asks again for all patients (after the analysis errors of a load). */
	refetchAll: () => void;
}

const pending: AnalysesEntry = { status: "pending" };

function toEntry(state: QueryState): AnalysesEntry {
	if (state.status === "fulfilled" && state.data) return { status: "ready", analyses: state.data.analyses };
	if (state.status === "rejected") return { status: "failed", error: state.error };
	return pending;
}

function sameEntries(a: Record<string, AnalysesEntry>, b: Record<string, AnalysesEntry>): boolean {
	const keys = Object.keys(a);
	if (keys.length !== Object.keys(b).length) return false;
	return keys.every((key) => {
		const left = a[key]!;
		const right = b[key];
		if (!right || left.status !== right.status) return false;
		if (left.status === "failed") return right.status === "failed" && left.error === right.error;
		return left.status !== "ready" || (right.status === "ready" && left.analyses === right.analyses);
	});
}

/**
 * The analyses of the given patients, one query (and one cache entry) per
 * patient, asked in parallel. A subscription is made when an id comes in and
 * given up when it goes or the component ends; an id that stays is not asked
 * again, also not after a failure (that is `retry`). Errors are not reported
 * here; the view does it. Used only inside the plugin.
 */
export function usePatientAnalyses(patientIds: string[]): PatientAnalysesControls {
	const dispatch = useAppDispatch();
	const subscriptions = useRef(new Map<string, Subscription>());
	const idsKey = JSON.stringify([...new Set(patientIds)]);
	const ids = useMemo(() => JSON.parse(idsKey) as string[], [idsKey]);

	useEffect(() => {
		const current = subscriptions.current;
		for (const id of ids) if (!current.has(id)) current.set(id, dispatch(endpoint.initiate(id, { forceRefetch: true })));
		for (const [id, subscription] of [...current]) {
			if (ids.includes(id)) continue;
			subscription.unsubscribe();
			current.delete(id);
		}
	}, [dispatch, ids]);

	useEffect(() => {
		const current = subscriptions.current;
		return () => {
			for (const subscription of current.values()) subscription.unsubscribe();
			current.clear();
		};
	}, []);

	const byPatient = useAppSelector(
		(state: AppState) => Object.fromEntries(ids.map((id) => [id, toEntry(endpoint.select(id)(state as unknown as ApiState))])),
		sameEntries,
	);

	const retry = useCallback((patientId: string) => void subscriptions.current.get(patientId)?.refetch(), []);
	const refetchAll = useCallback(() => {
		for (const subscription of subscriptions.current.values()) void subscription.refetch();
	}, []);

	return { byPatient, retry, refetchAll };
}
