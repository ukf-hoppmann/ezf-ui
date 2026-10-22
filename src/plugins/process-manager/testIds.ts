/** The states of the page „Prozesse“ in which it shows a notice instead of the processes. */
export type ProcessesNotice = "loading" | "error" | "empty" | "unknownProcess" | "unknownTemplate";

/** Test ids of the process manager plugin (architecture rule 7). */
export const processManagerTestIds = {
	/** The page of the entry `processes`. */
	processesPage: "process-manager.processes-page",
	/** The (native) selection field of the process in the header; its value is the `process_value_id`, or `new` for a new process. */
	processSelect: "process-manager.process-select",
	/** The button „Neuer Prozess“ of the template picker. */
	templatePickerButton: "process-manager.template-picker-button",
	/** The entry of the open template picker for the template with this `process_id`. */
	templatePickerOption: (processId: string) => `process-manager.template-picker-option.${processId}`,
	/** The notice in the open template picker while the templates are loading, missing, or failed. */
	templatePickerNotice: "process-manager.template-picker-notice",
	/** The list of the processes of the patient. */
	processList: "process-manager.process-list",
	/** The entry of the list for the process with this `process_value_id`; `aria-current` marks the chosen one. */
	processListItem: (processValueId: string) => `process-manager.process-list-item.${processValueId}`,
	/** The notice of the page in a state without processes to show. */
	processesNotice: (notice: ProcessesNotice) => `process-manager.processes-notice.${notice}`,
	/** The button of the error notice that loads the processes again. */
	retryButton: "process-manager.retry-button",
	/** The notice of the page for a new process that is not saved yet. */
	newProcessNotice: "process-manager.new-process-notice",
	/** The container of a `FormView`. */
	formView: "process-manager.form-view",
	/** The input of the field with this `field_id` (the native input, textarea, or select). */
	formField: (fieldId: string) => `process-manager.form-field.${fieldId}`,
	/** The error text below the field with this `field_id`; only there while the field shows an error. */
	formFieldError: (fieldId: string) => `process-manager.form-field-error.${fieldId}`,
} as const;
