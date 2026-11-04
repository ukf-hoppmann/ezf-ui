/** Test ids of the process builder plugin (architecture rule 7). */
export const processBuilderTestIds = {
	/** The page of the entry `editor` in the sidebar of the tab `templates`. */
	editorPage: "process-builder.editor-page",
	/** The button „Neu“ that starts an empty template. */
	newButton: "process-builder.new-button",
	/** The button „Öffnen“ that opens the list of the templates (the picker of the process manager). */
	openButton: "process-builder.open-button",
	/** The button „Speichern“. */
	saveButton: "process-builder.save-button",
	/** The input for the name of the template. */
	nameField: "process-builder.name-field",
	/** The input for the label of the selected main form. */
	formLabelField: "process-builder.form-label-field",
	/** The notice that replaces the editor: `none` (nothing opened), `loading`, `error`, `unknownTemplate`. */
	notice: (kind: EditorNotice) => `process-builder.notice.${kind}`,
	/** The button in the notice `error` that loads the template again. */
	retryButton: "process-builder.retry-button",
} as const;

/** The states of the page in which it shows a notice instead of the editor. */
export type EditorNotice = "none" | "loading" | "error" | "unknownTemplate";
