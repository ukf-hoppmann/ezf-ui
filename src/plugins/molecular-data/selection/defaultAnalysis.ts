import type { PatientAnalysis } from "../types";

/**
 * The analysis that is chosen when a patient is added: the first one with SNV
 * data in the order of the backend (newest first), or `null` if there is none.
 * The only place of this rule.
 */
export function defaultAnalysis(analyses: PatientAnalysis[]): PatientAnalysis | null {
	return analyses.find((analysis) => analysis.has_snv_data) ?? null;
}
