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

/** The states of the page „Prozessübersicht“ in which it shows a notice instead of the table. */
export type OverviewNotice = "noTemplate" | "loading" | "unknownTemplate" | "templatesError" | "formsError";

/** Test ids of the process manager plugin (architecture rule 7). */
/** Where a bar of actions for the shown form stands: above the tree, or in the head of the form. */
export type ActionsPlace = "tree" | "form";

/** A choice of the menu that orders the cards of the processes: the order, or the direction. */
export type ProcessSortOption = "time" | "template" | "newest" | "oldest";

export const processManagerTestIds = {
	/** The page of the entry `process-overview`. */
	overviewPage: "process-manager.overview-page",
	/** The chip in the header that shows or hides the columns of the form with this `form_id`; `aria-pressed` is true while they are shown. */
	overviewFormChip: (formId: string) => `process-manager.overview-form-chip.${formId}`,
	/** The table of the overview (around the grid). */
	overviewTable: "process-manager.overview-table",
	/** The notice of the overview in a state without a table to show. */
	overviewNotice: (notice: OverviewNotice) => `process-manager.overview-notice.${notice}`,
	/** The button of an error notice of the overview that loads the data again. */
	overviewRetryButton: "process-manager.overview-retry-button",
	/** The page of the entry `processes`. */
	processesPage: "process-manager.processes-page",
	/** The button of the template picker. */
	templatePickerButton: "process-manager.template-picker-button",
	/** The entry of the open template picker for the template with this `process_id`. */
	templatePickerOption: (processId: string) => `process-manager.template-picker-option.${processId}`,
	/** The notice in the open template picker while the templates are loading, missing, or failed. */
	templatePickerNotice: "process-manager.template-picker-notice",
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
	/** The panel around the form of the chosen node (or the notice in its place), next to the panel of the processes. */
	formPanel: "process-manager.form-panel",
	/** The panel with the card for a new process, the cards of the processes, and the tree below the chosen one. */
	processListPanel: "process-manager.process-list-panel",
	/** The card for a new process at the top of the panel. */
	newProcessCard: "process-manager.new-process-card",
	/** The button of that card that shows the chosen template and opens the menu of the templates; it does not start a process. */
	newProcessTemplate: "process-manager.new-process-template",
	/** The „+“ of that card: it starts a new process from the chosen template. */
	newProcessAdd: "process-manager.new-process-add",
	/** The card of a process; `id` is its `process_value_id`, or `new`. `aria-current` marks the chosen one, `aria-expanded` whether its forms are shown below it. */
	processCard: (id: string) => `process-manager.process-card.${id}`,
	/** The name of the template above its group of cards, when they are ordered by template. */
	processGroup: (templateId: string) => `process-manager.process-group.${templateId}`,
	/** The heading „Prozesse“ above the cards; the sort button stands in its row. */
	processListHeading: "process-manager.process-list-heading",
	/** The button that opens the menu of the order of the cards. */
	processSortButton: "process-manager.process-sort-button",
	/** A choice of that menu; `aria-checked` marks the current order and direction. */
	processSortOption: (option: ProcessSortOption) => `process-manager.process-sort-option.${option}`,
	/** The heading „Formulare“ below it, over the forms of the chosen process; the actions for the shown form stand in its row. */
	processListFormsHeading: "process-manager.process-list-forms-heading",
	/** The part of the panel that scrolls (the cards and the tree); the head with the buttons stands above it. */
	processListScroll: "process-manager.process-list-scroll",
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
	/** The row of a subform field in a form (label, number of entries, button). */
	subformRow: (fieldId: string) => `process-manager.subform-row.${fieldId}`,
	/** The number of entries in that row. */
	subformCount: (fieldId: string) => `process-manager.subform-count.${fieldId}`,
	/** The button in that row: „Neuer Eintrag“, or „Eintrag öffnen“ when the field takes only one entry and has it. */
	subformAddButton: (fieldId: string) => `process-manager.subform-add-button.${fieldId}`,
	/** The bar of actions for the shown form; `place` is where it stands, `tree` or `form` (the same actions are shown in both for the comparison). */
	entryActions: (place: ActionsPlace) => `process-manager.entry-actions.${place}`,
	/** The button in that bar that starts a copy of the shown entry. */
	entryActionCopy: (place: ActionsPlace) => `process-manager.entry-action-copy.${place}`,
	/** The „+“ in that bar: it starts a new entry, or opens the menu of the subform fields when there are several. */
	entryActionAdd: (place: ActionsPlace) => `process-manager.entry-action-add.${place}`,
	/** The entry of that menu for the subform field `fieldId`. */
	entryActionAddOption: (place: ActionsPlace, fieldId: string) => `process-manager.entry-action-add-option.${place}.${fieldId}`,
	/** The title above the form that says which form it is. */
	formTitle: "process-manager.form-title",
	/** The text of a row of the tree that shows in full over the rows beside it while the pointer is on a cut-off name. */
	treeNameExpanded: "process-manager.tree-name-expanded",
	/** The bar between the tree and the form that is dragged to change the width of the tree. */
	treeResizeHandle: "process-manager.tree-resize-handle",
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
