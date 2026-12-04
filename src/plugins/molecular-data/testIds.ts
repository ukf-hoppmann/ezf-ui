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
} as const;
