/**
 * The codes of a failed `loadSnvData` after which the analyses are asked for
 * again: the chosen analysis is not the patient's, or has no SNV data. The one
 * place of these names (proposal of backend TASK-050, not final); a plugin
 * only tells the case apart by `code` and never reads the text (rule 2.4).
 */
export const analysisErrorCodes: readonly string[] = ["analysis_not_of_patient", "analysis_without_snv_data"];

/** Whether the code is one of `analysisErrorCodes`. */
export function isAnalysisErrorCode(code: string | undefined): boolean {
	return code !== undefined && analysisErrorCodes.includes(code);
}
