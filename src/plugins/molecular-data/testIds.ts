/** Test ids of the molecular-data plugin (architecture rule 7). */
export const molecularDataTestIds = {
	/** The page of the entry `filter`. */
	filterPage: "molecular-data.filter-page",
	/** The input of the patient search in the loading area; its hits are `<id>-option.<piz>`. */
	patientSearch: "molecular-data.patient-search",
	/** The progress indicator of a running load. */
	loadProgress: "molecular-data.load-progress",
	/** The text "nothing loaded". */
	nothingLoaded: "molecular-data.nothing-loaded",
	/** The retry button of the loaded state after a failed request. */
	loadedStateRetry: "molecular-data.loaded-state-retry",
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
	/** The page of the entry `variants`. */
	variantsPage: "molecular-data.variants-page",
	/** The number of variants ("n variants"). */
	variantsCount: "molecular-data.variants-count",
	/** The page selection above the papers; below them it is `variantsPaginationBottom`. */
	variantsPagination: "molecular-data.variants-pagination",
	variantsPaginationBottom: "molecular-data.variants-pagination-bottom",
	/** The choice of the page size (above; below `variantsPageSizeBottom`). */
	variantsPageSize: "molecular-data.variants-page-size",
	variantsPageSizeBottom: "molecular-data.variants-page-size-bottom",
	/** The buttons "previous page" and "next page" (above; below the `…Bottom` ids). */
	variantsPagePrevious: "molecular-data.variants-page-previous",
	variantsPageNext: "molecular-data.variants-page-next",
	variantsPagePreviousBottom: "molecular-data.variants-page-previous-bottom",
	variantsPageNextBottom: "molecular-data.variants-page-next-bottom",
	/** The header row with the labels of the slots. */
	variantsHeader: "molecular-data.variants-header",
	/** The paper of a variant. */
	variantPaper: (variantId: string) => `molecular-data.variant-paper.${variantId}`,
	/** A slot of a paper; `slotKey` is the id of the slot, for a patient slot `<id>.<patientId>`. */
	variantSlot: (variantId: string, slotKey: string) => `molecular-data.variant-slot.${variantId}.${slotKey}`,
	/** The text "no variants". */
	variantsNone: "molecular-data.variants-none",
	/** The notice "nothing loaded" of the page `variants`, and its link to the page `filter`. */
	variantsNothingLoaded: "molecular-data.variants-nothing-loaded",
	variantsToFilter: "molecular-data.variants-to-filter",
	/** The placeholders of the list while it loads and after a failed load, and the retry button. */
	variantsLoading: "molecular-data.variants-loading",
	variantsFailed: "molecular-data.variants-failed",
	variantsRetry: "molecular-data.variants-retry",
} as const;
