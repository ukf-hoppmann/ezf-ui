import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import { useLogger } from "../../core";
import { useGetPatientByPizQuery } from "./api";
import { pizParameter, type CurrentPatient } from "./currentPatient";

/**
 * The current patient: the state of the patient whose PIZ stands in the
 * address (context parameter `piz`). The data comes from the cache of the
 * plugin's own API, so every user of the same PIZ shares one request. Several
 * patients with the same PIZ are an error in the data and count as `error`.
 */
export function useCurrentPatient(): CurrentPatient {
	const logger = useLogger();
	const [searchParams] = useSearchParams();
	const piz = searchParams.get(pizParameter) || undefined;
	// `currentData` is empty while the PIZ changes; `data` would still show the previous patient.
	const { currentData, isError, error, refetch } = useGetPatientByPizQuery(piz ?? skipToken);
	const ambiguousCount = currentData?.status === "ambiguous" ? currentData.count : undefined;

	useEffect(() => {
		if (ambiguousCount !== undefined) logger.error({ action: "load-patient", message: "several patients have the same PIZ", data: { piz, count: ambiguousCount } });
	}, [logger, piz, ambiguousCount]);

	return useMemo((): CurrentPatient => {
		if (piz === undefined) return { status: "none" };
		if (isError) return { status: "error", error, retry: () => void refetch() };
		if (!currentData) return { status: "loading" };
		switch (currentData.status) {
			case "found":
				return { status: "found", patient: currentData.patient };
			case "notFound":
				return { status: "notFound" };
			case "ambiguous":
				return { status: "error" };
		}
	}, [piz, isError, error, refetch, currentData]);
}
