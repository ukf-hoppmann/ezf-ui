import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { v4 as uuid } from "uuid";
import { modals } from "../../../core";
import { entriesOf, findFormNode, type ProcessTree } from "../tree/processTree";
import { canAddEntry, droppedEntries, findEntryOwner, newProvisionalCopy, newProvisionalEntry, withProvisionalEntries, type ProvisionalEntry } from "./provisionalEntries";
import type { Form } from "../types";
import { useProcessSelection } from "../tree/useProcessSelection";

export interface ProvisionalEntries {
	/** The tree with the entries the user started and has not saved yet; missing while there is no tree. */
	tree: ProcessTree | undefined;
	/**
	 * Starts an entry in the subform field `fieldId` of the node with this key and
	 * chooses it. Below a form that is not saved yet it only tells the user to
	 * save first; in a field with only one entry that has one it chooses that.
	 */
	startEntry(parentKey: string, fieldId: string): void;
	/**
	 * Starts a copy of the saved entry `key`, whose saved form is `form`, in the same
	 * field and chooses it. Nothing happens in a field with only one entry.
	 */
	copyEntry(key: string, form: Form): void;
	/** The form a provisional entry starts with when it is a copy; none for a new entry and for any other node. */
	seedOf(key: string): Form | undefined;
	/** Gives up the provisional entry with this key by going back to its parent; the core asks first if it has unsaved changes. */
	discard(key: string): void;
}

/**
 * The entries the user started and has not saved yet, hung into the tree of
 * the process. They live on this page only: an entry shows only while it is the
 * chosen node, so it is gone when the view moves to another node, when the tree
 * has it (it was saved), and on reload. It is the page's own state because the
 * backend does not know the entry.
 */
export function useProvisionalEntries(tree: ProcessTree | undefined): ProvisionalEntries {
	const { t } = useTranslation("process-manager");
	const { formKey, selectForm } = useProcessSelection();
	const [entries, setEntries] = useState<ProvisionalEntry[]>([]);
	const [previousKey, setPreviousKey] = useState(formKey);

	// An entry hangs in the tree only while it is the chosen node: one the view has left is gone, whether the user saved it or not,
	// and one whose move was declined (the core asked about unsaved changes) never shows up.
	if (previousKey !== formKey) {
		setPreviousKey(formKey);
		if (entries.some((entry) => entry.node.form_value_id !== formKey)) setEntries(entries.filter((entry) => entry.node.form_value_id === formKey));
	}

	const live = useMemo(() => (tree ? entries.filter((entry) => entry.node.form_value_id === formKey && !droppedEntries(tree, [entry]).length) : []), [tree, entries, formKey]);
	const merged = useMemo(() => (tree ? withProvisionalEntries(tree, live) : undefined), [tree, live]);

	const startEntry = useCallback(
		(parentKey: string, fieldId: string) => {
			const parent = merged && findFormNode(merged, parentKey);
			const subform = parent?.form_fields?.find((candidate) => candidate.field_id === fieldId);
			if (!parent || !subform) return;
			if (parent.form_value_id === undefined || parent.provisional) {
				void modals.alert({ severity: "warning", title: t("subform.saveFirstTitle"), message: t("subform.saveFirstMessage") });
				return;
			}
			if (!canAddEntry(subform)) {
				const existing = entriesOf(subform)[0]?.form_value_id;
				if (existing) selectForm(existing);
				return;
			}
			const entry = newProvisionalEntry({ parent, subform, formValueId: uuid(), label: t("subform.provisionalLabel", { field: subform.field_label }) });
			setEntries((current) => [...current, entry]);
			selectForm(entry.node.form_value_id!);
		},
		[merged, selectForm, t],
	);

	const copyEntry = useCallback(
		(key: string, form: Form) => {
			const owner = merged && findEntryOwner(merged, key);
			if (!owner || owner.parent.provisional || !canAddEntry(owner.subform)) return;
			const label = t("subform.provisionalLabel", { field: owner.subform.field_label });
			const entry = newProvisionalCopy({ parent: owner.parent, subform: owner.subform, source: form, formValueId: uuid(), label });
			setEntries((current) => [...current, entry]);
			selectForm(entry.node.form_value_id!);
		},
		[merged, selectForm, t],
	);

	const seedOf = useCallback((key: string) => live.find((candidate) => candidate.node.form_value_id === key)?.seed, [live]);

	const discard = useCallback(
		(key: string) => {
			const entry = live.find((candidate) => candidate.node.form_value_id === key);
			if (entry) selectForm(entry.parentKey);
		},
		[live, selectForm],
	);

	return useMemo(() => ({ tree: merged, startEntry, copyEntry, seedOf, discard }), [merged, startEntry, copyEntry, seedOf, discard]);
}
