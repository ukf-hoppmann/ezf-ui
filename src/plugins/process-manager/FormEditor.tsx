import { Box, Button, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUnsavedChanges } from "../../core";
import { useCurrentPatient } from "../patient";
import { FormNodeProvider, useEntryActions } from "./entryActions";
import { FormView } from "./FormView";
import { formNodeKey, type FormNode, type ProcessTree } from "./processTree";
import { canAddEntry, findEntryOwner } from "./provisionalEntries";
import { isFormDirty } from "./saveRequest";
import { processManagerTestIds } from "./testIds";
import type { Form } from "./types";
import { useFormSave } from "./useFormSave";
import { useUniqueValues } from "./useUniqueValues";
import { useProcessSelection } from "./useProcessSelection";

export interface FormEditorProps {
	tree: ProcessTree;
	node: FormNode;
	/** The form as loaded; a different one (after a save the reloaded one) replaces the draft unless the user typed since. */
	initial: Form;
	/** Told whenever the form gains or loses unsaved changes, and `false` when the editor goes away. */
	onDirtyChange(dirty: boolean): void;
}

/** What the editor holds: the form it last got (`source`), the state it counts as saved (`baseline`), and what the user typed (`draft`). */
interface EditorState {
	source: Form;
	baseline: Form;
	draft: Form;
}

/**
 * The form of a node with its „Speichern“ button. Holds what the user types
 * until it is saved, tells the core about unsaved changes (so leaving asks
 * first), and keeps the view on the node when the save changes the process:
 * the address names the node, and a new process is named by its id as soon as
 * the process list has it.
 */
export function FormEditor({ tree, node, initial, onDirtyChange }: FormEditorProps) {
	const { t } = useTranslation("process-manager");
	const { processValueId, isNew, processes, replaceWithSaved, pinForm } = useProcessSelection();
	const { save } = useFormSave();
	// A provisional entry has an id of its own, but the backend does not know it yet.
	const unique = useUniqueValues(node.form_id, node.provisional ? undefined : node.form_value_id);
	const entryActions = useEntryActions();
	// The copy of an entry starts with the values of the original; a taken value of a unique field shows at once.
	const isCopy = node.provisional === true && entryActions?.seedOf(formNodeKey(node)) !== undefined;
	const current = useCurrentPatient();
	const patientId = current.status === "found" ? current.patient.id : undefined;

	const [stored, setStored] = useState<EditorState>({ source: initial, baseline: initial, draft: initial });
	// New data from the backend (after a save the reloaded form) replaces what is shown, but never what the user typed since.
	let state = stored;
	if (stored.source !== initial) {
		state = { source: initial, baseline: initial, draft: isFormDirty(stored.baseline, stored.draft) ? stored.draft : initial };
		setStored(state);
	}
	const dirty = isFormDirty(state.baseline, state.draft);

	const [showAllErrors, setShowAllErrors] = useState(isCopy);
	const [saving, setSaving] = useState(false);
	const [savedHere, setSavedHere] = useState(false);
	const [savedNewProcess, setSavedNewProcess] = useState<string>();
	const key = formNodeKey(node);
	const persisted = savedHere || (node.form_value_id !== undefined && !node.provisional);

	const { onFieldFocus } = unique;
	useEffect(() => {
		if (isCopy) for (const field of initial.form_fields ?? []) onFieldFocus(field);
	}, [isCopy, initial, onFieldFocus]);
	// A saved entry can be copied unless its field takes only one entry (a main form is no entry, so it has no owner).
	const owner = node.provisional ? undefined : findEntryOwner(tree, key);
	const canCopy = entryActions !== undefined && owner !== undefined && canAddEntry(owner.subform);
	useUnsavedChanges(dirty, { message: { key: "process-manager:form.unsavedMessage" }, scope: "query" });
	useEffect(() => {
		onDirtyChange(dirty);
		return () => onDirtyChange(false);
	}, [dirty, onDirtyChange]);
	// The address must not name a process the list does not know yet; that would show „Prozess gibt es nicht“.
	useEffect(() => {
		if (savedNewProcess !== undefined && processes?.some((process) => process.process_value_id === savedNewProcess)) replaceWithSaved(savedNewProcess, key);
	}, [savedNewProcess, processes, replaceWithSaved, key]);

	async function onSave() {
		if (saving || patientId === undefined || processValueId === undefined) return;
		const form = state.draft;
		setSaving(true);
		const outcome = await save({ tree, node, form, patientId, processValueId }, unique.takenValues);
		setSaving(false);
		setShowAllErrors(outcome === "invalid");
		if (outcome !== "saved") return;
		setStored((latest) => ({ ...latest, baseline: form }));
		setSavedHere(true);
		// The saved value is now the form's own; values loaded before the save would count it as taken.
		unique.reset();
		if (isNew) setSavedNewProcess(processValueId);
		else pinForm(key);
	}

	// The fields scroll on their own, the row with the state and the buttons stands below them: the paper around (`ProcessView`) is as high as the window allows, and this fills it.
	return (
		<Box sx={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0, gap: 1.5 }}>
			<Box sx={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", pt: 0.5 }}>
				<FormNodeProvider value={node}>
					<FormView form={state.draft} setForm={(draft) => setStored((latest) => ({ ...latest, draft }))} takenValues={unique.takenValues} onFieldFocus={unique.onFieldFocus} showAllErrors={showAllErrors} />
				</FormNodeProvider>
			</Box>
			<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexShrink: 0, pt: 1.5, borderTop: 1, borderColor: "divider" }}>
				<Typography
					variant="body2"
					color="text.secondary"
					data-testid={processManagerTestIds.formState}
					data-state={persisted && !dirty ? "saved" : "unsaved"}
				>
					{persisted && !dirty ? t("form.stateSaved") : t("form.stateUnsaved")}
				</Typography>
				<Box sx={{ display: "flex", gap: 1 }}>
					{canCopy && (
						<Button variant="text" onClick={() => entryActions.copyEntry(key, state.baseline)} disabled={saving} data-testid={processManagerTestIds.formCopyButton}>
							{t("subform.copy")}
						</Button>
					)}
					{node.provisional && entryActions && (
						<Button variant="text" onClick={() => entryActions.discard(key)} disabled={saving} data-testid={processManagerTestIds.formDiscardButton}>
							{t("subform.discard")}
						</Button>
					)}
					<Button variant="contained" onClick={() => void onSave()} disabled={saving || (persisted && !dirty)} data-testid={processManagerTestIds.formSaveButton}>
						{saving ? t("form.saving") : t("form.save")}
					</Button>
				</Box>
			</Box>
		</Box>
	);
}
