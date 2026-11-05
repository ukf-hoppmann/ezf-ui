import { buildFormTree, type FormTreeNode } from "../model/formTree";
import { activeForms } from "../model/query";
import type { Template } from "../model/types";
import { canDrop, type DragData } from "./dragData";

/** The entry of „Entfernt“ that is to be restored: a field or a main form. */
export type RemovedEntry = Extract<DragData, { kind: "removedField" | "removedForm" }>;

/** A form of the tree that can take the entry: with its name, its depth in the tree, and the place the drop would name. */
export interface RestoreForm {
	formId: string;
	label: string;
	depth: number;
	target: DragData;
}

/** Where an entry can be restored without dragging: the forms that take it, and the line of the main forms (a subform field with a single entry becomes a main form). */
export interface RestoreTargets {
	forms: RestoreForm[];
	/** The line behind the last main form; only for an entry that can become a main form. */
	mainForm?: DragData;
}

const flatten = (nodes: readonly FormTreeNode[], depth = 0): { node: FormTreeNode; depth: number }[] => nodes.flatMap((node) => [{ node, depth }, ...flatten(node.children, depth + 1)]);

/**
 * The places an entry of „Entfernt“ can go to, for the menu „Wiederherstellen
 * in …“ that does without dragging (spec STORY-020, section 2). It asks
 * `canDrop` for each active form of the tree in the order of the tree, so the
 * menu offers exactly what a drag accepts: a field goes onto the row of a
 * form, a main form into the list of a form. What a drop then does is `applyDrop`'s business.
 */
export function restoreTargets(template: Template, moved: RemovedEntry): RestoreTargets {
	const forms: RestoreForm[] = [];
	for (const { node, depth } of flatten(buildFormTree(template))) {
		const target: DragData = moved.kind === "removedField" ? { kind: "formTarget", formId: node.id } : { kind: "fieldList", formId: node.id };
		if (canDrop(template, moved, target)) forms.push({ formId: node.id, label: node.label, depth, target });
	}
	const end: DragData = { kind: "formGap", index: activeForms(template.forms).length };
	return canDrop(template, moved, end) && moved.kind === "removedField" ? { forms, mainForm: end } : { forms };
}
