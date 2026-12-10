import { createPluginApi } from "../../core";
import type { PatientAnalyses, SnvLoadResponse, SnvSelection, SnvState } from "./types";

/**
 * The plugin's own API with its own cache, key `molecular-data.api`: the
 * endpoints of the backend plugin `VariantFilter` (rule 2.1 of the scope).
 * The state is never copied anywhere else (rule 4.1 of the scope); the tag
 * `SnvState` lets a load fetch it anew. Used only inside the plugin.
 */
export const molecularDataApi = createPluginApi(
	"molecular-data",
	(build) => ({
		/** What the backend has loaded for this session. Reading it renews the timers of the backend. */
		getSnvState: build.query<SnvState, void>({
			query: () => ({ url: "getSnvState" }),
			providesTags: ["SnvState"],
		}),
		/**
		 * The analyses of one patient that can be offered for loading; one call and
		 * one cache entry per patient. Changes nothing in the session. Analyses
		 * change rarely, so there is no `refetchOnFocus` (decided 2026-12-10); they
		 * are asked again when a patient is added, on "retry", and after the
		 * analysis errors of a load.
		 */
		getPatientAnalyses: build.query<PatientAnalyses, string>({
			query: (patientId) => ({ url: "getPatientAnalyses", params: { patient_id: patientId } }),
		}),
		/**
		 * Loads the data of the chosen analyses into the cache of the session:
		 * one pair of patient and analysis per patient, in the order of the
		 * patients, not empty, no patient twice (the caller makes sure of it).
		 * The call returns when the backend is done. After any successful
		 * answer the state is fetched anew.
		 */
		loadSnvData: build.mutation<SnvLoadResponse, SnvSelection[]>({
			query: (selections) => ({ url: "loadSnvData", method: "POST", body: { selections } }),
			invalidatesTags: (_result, error) => (error ? [] : ["SnvState"]),
		}),
	}),
	{ tagTypes: ["SnvState"] },
);

/**
 * The key under which every user of `loadSnvData` shares the state of the last
 * load, so the loading area and the banners of this tab see the same answer.
 */
export const loadCacheKey = "molecular-data.load";

export const { useGetSnvStateQuery, useGetPatientAnalysesQuery, useLoadSnvDataMutation } = molecularDataApi;
