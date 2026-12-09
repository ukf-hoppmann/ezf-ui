/** Test ids of the process builder plugin (architecture rule 7). */
export const processBuilderTestIds = {
	/** The page of the entry `editor` in the sidebar of the tab `templates`. */
	editorPage: "process-builder.editor-page",
	/** The button „Neu“ that starts an empty template. */
	newButton: "process-builder.new-button",
	/** The button „Öffnen“ that opens the list of the templates (the picker of the process manager). */
	openButton: "process-builder.open-button",
	/** The card of the template at the top of the left column: its name, „Neu“ and „Öffnen“. It stands also while no template is opened. */
	templateCard: "process-builder.template-card",
	/** The name in the card as long as it is not edited; a click turns it into the input `nameField`. `data-problem` is `true` while it is marked after a refused save. */
	nameButton: "process-builder.name-button",
	/** The foot of the left column: the switch between editing and preview, and „Speichern“. It stays while the column scrolls. */
	editorFooter: "process-builder.editor-footer",
	/** The button „Speichern“. */
	saveButton: "process-builder.save-button",
	/** The switch between editing and the preview. */
	modeToggle: "process-builder.mode-toggle",
	/** A button of that switch, by mode: `edit` or `preview`; `aria-pressed` is true for the mode that is shown. */
	modeButton: (mode: string) => `process-builder.mode-button.${mode}`,
	/** The preview of the selected form (right of the tree, in place of the editor). */
	previewPanel: "process-builder.preview-panel",
	/** The button „Prüfen“ of the preview: shows the errors of all fields. */
	checkButton: "process-builder.check-button",
	/** The result of „Prüfen“: how many fields have an error, or that all are fine. */
	checkResult: "process-builder.check-result",
	/** The input for the name of the template; it replaces the name in the card while the name is edited. */
	nameField: "process-builder.name-field",
	/** The input for the label of the selected main form. */
	formLabelField: "process-builder.form-label-field",
	/** The columns of the editor: three while editing, two in the preview. */
	columns: "process-builder.columns",
	/** The paper on the left with the tree of the forms (and the card of the template above it). */
	structurePanel: "process-builder.structure-panel",
	/** The paper „Eigenschaften“ on the right: the settings of the chosen field; gone in the preview. */
	propertiesPanel: "process-builder.properties-panel",
	/** The paper „Entfernt“ on the right under „Eigenschaften“: the removed main forms and fields; gone in the preview. */
	removedPanel: "process-builder.removed-panel",
	/** The head of „Entfernt“ with the number of entries; a click opens and closes the list (`aria-expanded`). */
	/** The head of „Eigenschaften“ that opens and closes the panel. */
	propertiesToggle: "process-builder.properties-toggle",
	removedToggle: "process-builder.removed-toggle",
	/** The hint in „Entfernt“ while nothing is removed. */
	removedEmptyNotice: "process-builder.removed-empty-notice",
	/** The entry of a removed main form or field in „Entfernt“, by `form_id` or `field_id`; `data-kind` is `form` or `field`. */
	removedItem: (id: string) => `process-builder.removed-item.${id}`,
	/** The handle of an entry of „Entfernt“, by `form_id` or `field_id`: dragging it restores the entry elsewhere. */
	removedDragHandle: (id: string) => `process-builder.removed-drag-handle.${id}`,
	/** The button ⋯ of an entry of „Entfernt“, by `form_id` or `field_id`: opens the menu „Wiederherstellen in …“ (the way without dragging). It shows while the pointer is on the entry or the focus is in it. */
	removedMenuButton: (id: string) => `process-builder.removed-menu-button.${id}`,
	/** An item of that menu, by the id of the entry and the id of the form it goes to, or `main` for „Als Hauptformular“. */
	removedMenuItem: (id: string, target: string) => `process-builder.removed-menu-item.${id}.${target}`,
	/** The button „Wiederherstellen“ of an entry of „Entfernt“, by `form_id` or `field_id`; disabled for a field whose form is removed. */
	removedRestoreButton: (id: string) => `process-builder.removed-restore-button.${id}`,
	/** The tree of the forms of the template. */
	tree: "process-builder.tree",
	/** The clickable row of a form in the tree, by `form_id` (main forms and subforms); `data-problem` is `true` while it is marked after a refused save. */
	treeItem: (formId: string) => `process-builder.tree-item.${formId}`,
	/** The icon „Formular entfernen“ at the end of the row of a main form in the tree, by `form_id`; removes the form at once. */
	treeRemoveButton: (formId: string) => `process-builder.tree-remove-button.${formId}`,
	/** The full name of a form in the tree, laid over the row while the pointer is on a cut-off name. */
	treeNameExpanded: "process-builder.tree-name-expanded",
	/** The paper „Hinzufügen“ under the tree: the building blocks for new forms and fields. */
	addPanel: "process-builder.add-panel",
	/** A building block of the paper „Hinzufügen“: `form` or a field type (`str`, `integer`, …); a click adds it, a drag places it. */
	addItem: (block: string) => `process-builder.add-item.${block}`,
	/** The line on the level of the main forms in the tree where the block „Formular“ is dropped to become a main form, by the index of the main form behind it (the number of main forms for the end). */
	formGap: (index: number) => `process-builder.form-gap.${index}`,
	/** The icon „Formular entfernen“ next to the title of the selected main form: removes it. */
	removeFormButton: "process-builder.remove-form-button",
	/** The editor of the selected form (right of the tree); `data-form-id` is its `form_id`. */
	formEditor: "process-builder.form-editor",
	/** The list of the fields of the selected form. */
	fieldList: "process-builder.field-list",
	/** The row of a field in the list, by `field_id`; `aria-selected` marks the chosen field, `data-problem` is `true` while it is marked after a refused save. */
	fieldRow: (fieldId: string) => `process-builder.field-row.${fieldId}`,
	/** A short info in the row of a field (`required`, `unique`, `singleEntry`). */
	/** The icon „Feld entfernen“ at the end of a row of the field list, by `field_id`; removes the field at once. */
	fieldRemoveButton: (fieldId: string) => `process-builder.field-remove-button.${fieldId}`,
	fieldBadge: (fieldId: string, badge: string) => `process-builder.field-badge.${fieldId}.${badge}`,
	/** The hint instead of the list while the form has no active field. */
	noFieldsNotice: "process-builder.no-fields-notice",
	/** The place behind the last row of the list (the whole list while the form has no field) where a field type of the palette is dropped to put it last. */
	fieldListEnd: "process-builder.field-list-end",
	/** The box with the settings of the chosen field; `data-field-id` is its `field_id`. */
	fieldSettings: "process-builder.field-settings",
	/** The hint in place of the settings while no field is chosen. */
	noFieldSelectedNotice: "process-builder.no-field-selected-notice",
	/** The type of the chosen field, shown as text (it cannot be changed). */
	fieldTypeInfo: "process-builder.field-type-info",
	/** The input for the label of the chosen field. */
	fieldLabelField: "process-builder.field-label-field",
	requiredSwitch: "process-builder.required-switch",
	uniqueSwitch: "process-builder.unique-switch",
	singleEntrySwitch: "process-builder.single-entry-switch",
	/** The heading of the preset of a bool field (it carries the hover text). */
	boolPresetLabel: "process-builder.bool-preset-label",
	/** A radio of the preset of a bool field: `yes`, `no`, or `none`. */
	boolPreset: (preset: string) => `process-builder.bool-preset.${preset}`,
	/** The list of the choices of an enum field. */
	enumOptions: "process-builder.enum-options",
	/** The input with the text of a choice, by its id. */
	enumOption: (optionId: string) => `process-builder.enum-option.${optionId}`,
	/** The button that removes a choice from use or brings it back, by its id; `aria-pressed` is true while the choice is active. */
	enumOptionToggle: (optionId: string) => `process-builder.enum-option-toggle.${optionId}`,
	enumNewOption: "process-builder.enum-new-option",
	enumAddButton: "process-builder.enum-add-button",
	/** A radio of the latest allowed date: `none`, `today`, or `date`. */
	maxDateMode: (mode: string) => `process-builder.max-date-mode.${mode}`,
	maxDateInput: "process-builder.max-date-input",
	maxDateUnavailable: "process-builder.max-date-unavailable",
	/** The checkbox of a field of the subform for the label of an entry, by `field_id`. */
	childLabelField: (fieldId: string) => `process-builder.child-label-field.${fieldId}`,
	/** The preview of the label of an entry. */
	childLabelPreview: "process-builder.child-label-preview",
	removeFieldButton: "process-builder.remove-field-button",
	/** The handle that drags an element (field, main form, or choice), by its id; it also takes the keyboard (Enter picks up, arrows move, Enter drops). */
	dragHandle: (id: string) => `process-builder.drag-handle.${id}`,
	/** The label that follows the pointer while a building block is dragged („Neues Hauptformular“, „Neues Unterformular“, or a field type). */
	dragLabel: "process-builder.drag-label",
	/** The hint in place of the editor while the template has no active main form. */
	noFormNotice: "process-builder.no-form-notice",
	/** The hint in the editor of a subform that its label is the label of its field. */
	subformHint: "process-builder.subform-hint",
	/** The button „JSON“ in the foot of the left column: opens the template as JSON. */
	jsonButton: "process-builder.json-button",
	/** The content of the JSON dialog (head and the chosen view). */
	jsonView: "process-builder.json-view",
	/** A button of the switch of the JSON dialog, by mode: `cards` or `split`; `aria-pressed` is true for the mode that is shown. */
	jsonViewMode: (mode: string) => `process-builder.json-view-mode.${mode}`,
	/** The counts „n Formulare · n Felder · n entfernt“ in the head of the JSON dialog. */
	jsonCounts: "process-builder.json-counts",
	/** The short note „kopiert“ after „JSON kopieren“. */
	jsonCopied: "process-builder.json-copied",
	/** A card of a form or field in the JSON dialog, by anchor (`form:<id>` or `field:<id>`). */
	jsonCard: (anchor: string) => `process-builder.json-card.${anchor}`,
	/** The button „Details“ of a card, by anchor; `aria-expanded` tells whether the details are open. */
	jsonDetailsToggle: (anchor: string) => `process-builder.json-details-toggle.${anchor}`,
	/** The list of the details of a card, by anchor. */
	jsonDetails: (anchor: string) => `process-builder.json-details.${anchor}`,
	/** The button „Rohdaten“ of a card, by anchor; `aria-expanded` tells whether the raw data are open. */
	jsonRawToggle: (anchor: string) => `process-builder.json-raw-toggle.${anchor}`,
	/** The raw data (JSON) of one element, by anchor. */
	jsonRaw: (anchor: string) => `process-builder.json-raw.${anchor}`,
	/** The button „Kopieren“ of the raw data of one element, by anchor. */
	jsonRawCopy: (anchor: string) => `process-builder.json-raw-copy.${anchor}`,
	/** The navigation tree of the forms at the left of the cards (main forms with their subforms nested). */
	jsonNav: "process-builder.json-nav",
	/** A row of that tree, by anchor (`form:<id>`); a click scrolls the cards to the form. */
	jsonNavItem: (anchor: string) => `process-builder.json-nav-item.${anchor}`,
	/** The view „JSON“: only the whole JSON, full width (the tab `json`). */
	jsonOnly: "process-builder.json-only",
	/** The button „Im JSON zeigen“ of a card, by anchor: switches to the tab „JSON“ and shows the element there. */
	jsonJump: (anchor: string) => `process-builder.json-jump.${anchor}`,
	/** The search input above the cards. */
	jsonSearch: "process-builder.json-search",
	/** The number of hits next to the search input. */
	jsonSearchCount: "process-builder.json-search-count",
	/** The button that clears the search. */
	jsonSearchClear: "process-builder.json-search-clear",
	/** The hint in place of the cards when the search has no hit. */
	jsonNoHits: "process-builder.json-no-hits",
	/** The switch „Entfernte anzeigen“. */
	jsonShowRemoved: "process-builder.json-show-removed",
	/** The toggle for the details of all cards: opens all, or closes all when all are open. */
	jsonDetailsAll: "process-builder.json-details-all",
	/** The toggle for all forms: opens all, or closes all when all are open. */
	jsonFormsAll: "process-builder.json-forms-all",
	/** The arrow of a form card that closes or opens its fields, by anchor; `aria-expanded` tells whether they show. */
	jsonFormToggle: (anchor: string) => `process-builder.json-form-toggle.${anchor}`,
	/** A mark in the head of a field card (`required`, `unique`, `singleEntry`), by anchor. */
	jsonBadge: (anchor: string, badge: string) => `process-builder.json-badge.${anchor}.${badge}`,
	/** The button that copies the JSON of one element from the head of its card, by anchor. */
	jsonCardCopy: (anchor: string) => `process-builder.json-card-copy.${anchor}`,
	/** The left column of „Baum + JSON“ (the structure). */
	jsonTree: "process-builder.json-tree",
	/** The right column of „Baum + JSON“ (the whole JSON, selectable). */
	jsonText: "process-builder.json-text",
	/** The notice that replaces the editor: `loading`, `error`, `unknownTemplate`. */
	notice: (kind: EditorNotice) => `process-builder.notice.${kind}`,
	/** The button in the notice `error` that loads the template again. */
	retryButton: "process-builder.retry-button",
} as const;

/** The states of the page in which it shows a notice instead of the editor. */
export type EditorNotice = "loading" | "error" | "unknownTemplate";
