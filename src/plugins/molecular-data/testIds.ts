/** Test ids of the molecular-data plugin (architecture rule 7). */
export const molecularDataTestIds = {
	/** The page of the entry `filter`. */
	filterPage: "molecular-data.filter-page",
	/** The input of the patient search in the loading area; its hits are `<id>-option.<piz>`. */
	patientSearch: "molecular-data.patient-search",
	/** The button "Load". */
	loadButton: "molecular-data.load-button",
	/** The progress indicator of a running load. */
	loadProgress: "molecular-data.load-progress",
	/** The result `not_loaded` of the last load. */
	loadOutcome: "molecular-data.load-outcome",
	/** The loaded state. */
	loadedState: "molecular-data.loaded-state",
	/** The text "nothing loaded". */
	nothingLoaded: "molecular-data.nothing-loaded",
	/** The retry button of the loaded state after a failed request. */
	loadedStateRetry: "molecular-data.loaded-state-retry",
	/** The chip of a chosen patient. */
	chip: (patientId: string) => `molecular-data.chip.${patientId}`,
	/** The remove button of a chip. */
	chipRemove: (patientId: string) => `molecular-data.chip-remove.${patientId}`,
	/** The entry of a patient in the loaded state. */
	loadedPatient: (patientId: string) => `molecular-data.loaded-patient.${patientId}`,
	/** The entry of a patient without analysis in the result of the load. */
	outcomePatient: (patientId: string) => `molecular-data.outcome-patient.${patientId}`,
	/** The section "Patients" with the papers. */
	patientPapers: "molecular-data.patient-papers",
	/** The paper of a patient. */
	paper: (patientId: string) => `molecular-data.paper.${patientId}`,
	/** The status label of a paper. */
	paperStatus: (patientId: string) => `molecular-data.paper-status.${patientId}`,
	/** The selection of the analysis in a paper. */
	paperAnalysis: (patientId: string) => `molecular-data.paper-analysis.${patientId}`,
	/** The remove button of a paper. */
	paperRemove: (patientId: string) => `molecular-data.paper-remove.${patientId}`,
	/** The button "undo" of a paper that is being removed. */
	paperRestore: (patientId: string) => `molecular-data.paper-restore.${patientId}`,
	/** The button "reset" of a paper with a changed analysis. */
	paperReset: (patientId: string) => `molecular-data.paper-reset.${patientId}`,
	/** The retry button of a paper whose analyses could not be fetched. */
	paperRetry: (patientId: string) => `molecular-data.paper-retry.${patientId}`,
	/** The button "load changes". */
	loadChanges: "molecular-data.load-changes",
	/** The button "discard changes". */
	discardChanges: "molecular-data.discard-changes",
	/** The reason why loading is blocked. */
	loadBlockedReason: "molecular-data.load-blocked-reason",
} as const;
