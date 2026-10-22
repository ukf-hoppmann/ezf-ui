/** The states of the page „Prozesse“ in which it shows a notice instead of the processes, the tree, or the form. */
export type ProcessesNotice =
	| "loading"
	| "error"
	| "empty"
	| "unknownProcess"
	| "unknownTemplate"
	| "treeLoading"
	| "treeError"
	| "noForms"
	| "unknownForm"
	| "formLoading"
	| "formError";

/** Test ids of the process manager plugin (architecture rule 7). */
export const processManagerTestIds = {
	/** The page of the entry `processes`. */
	processesPage: "process-manager.processes-page",
	/** The (native) selection field of the process in the header; its value is the `process_value_id`, or `new` for a new process. */
	processSelect: "process-manager.process-select",
	/** The group in the header that joins the selection field of the process and its button „Neu“. */
	processSelectGroup: "process-manager.process-select-group",
	/** The button of the template picker (in the header: the short „Neu“, joined to the selection field). */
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
	/** The button of the error notice that loads the tree of the process again. */
	retryTreeButton: "process-manager.retry-tree-button",
	/** The button of the error notice that loads the form of the chosen node again. */
	retryFormButton: "process-manager.retry-form-button",
	/** The notice of the page for a new process that is not saved yet. */
	newProcessNotice: "process-manager.new-process-notice",
	/** The panel above the tree with the list of the processes and „Neuer Prozess“. */
	processesPanel: "process-manager.processes-panel",
	/** The heading of that panel („Prozesse“). */
	processesPanelHeading: "process-manager.processes-panel-heading",
	/** The button „Neuer Prozess“ in that panel (the one in the header keeps `templatePickerButton`). */
	panelNewProcessButton: "process-manager.panel-new-process-button",
	/** The panel around the tree, set apart from the form. */
	treePanel: "process-manager.tree-panel",
	/** The panel around the form of the chosen node (or the notice in its place), next to the tree panel. */
	formPanel: "process-manager.form-panel",
	/** The heading of the tree panel („Formulare“). */
	treePanelHeading: "process-manager.tree-panel-heading",
	/** The tree of the chosen process. */
	processTree: "process-manager.process-tree",
	/** The icon of a row of the tree, by its item id; `data-kind` is `form`, `subform`, or `entry`. */
	treeIcon: (itemId: string) => `process-manager.tree-icon.${itemId}`,
	/** The number of entries next to a subform field in the tree. */
	treeSubformCount: (parentKey: string, fieldId: string) => `process-manager.tree-subform-count.${parentKey}.${fieldId}`,
	/** The clickable row of a node of the tree, by its key (`form_id` of a main form, `form_value_id` of an entry); `data-selected` marks the chosen one. */
	treeNode: (key: string) => `process-manager.tree-node.${key}`,
	/** The row of a subform field in the tree, below the node with key `parentKey`. */
	treeSubform: (parentKey: string, fieldId: string) => `process-manager.tree-subform.${parentKey}.${fieldId}`,
	/** The „+“ at the subform field `fieldId` of the node with key `parentKey` in the tree; it starts a new entry. */
	treeAddEntry: (parentKey: string, fieldId: string) => `process-manager.tree-add-entry.${parentKey}.${fieldId}`,
	/** The row of a subform field in a form (label, number of entries, button). */
	subformRow: (fieldId: string) => `process-manager.subform-row.${fieldId}`,
	/** The number of entries in that row. */
	subformCount: (fieldId: string) => `process-manager.subform-count.${fieldId}`,
	/** The button in that row: „Neuer Eintrag“, or „Eintrag öffnen“ when the field takes only one entry and has it. */
	subformAddButton: (fieldId: string) => `process-manager.subform-add-button.${fieldId}`,
	/** The button that starts a copy of the entry shown. */
	formCopyButton: "process-manager.form-copy-button",
	/** The button that gives up a provisional entry. */
	formDiscardButton: "process-manager.form-discard-button",
	/** The marker next to a node of the tree whose form has unsaved changes. */
	treeUnsaved: (key: string) => `process-manager.tree-unsaved.${key}`,
	/** The button that saves the form of the chosen node. */
	formSaveButton: "process-manager.form-save-button",
	/** The note at the form whether it is saved; `data-state` is `saved` or `unsaved`. */
	formState: "process-manager.form-state",
	/** The container of a `FormView`. */
	formView: "process-manager.form-view",
	/** The input of the field with this `field_id` (the native input, textarea, or select). */
	formField: (fieldId: string) => `process-manager.form-field.${fieldId}`,
	/** The error text below the field with this `field_id`; only there while the field shows an error. */
	formFieldError: (fieldId: string) => `process-manager.form-field-error.${fieldId}`,
} as const;
