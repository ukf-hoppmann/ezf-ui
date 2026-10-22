import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { useMemo, type ReactNode } from "react";
import type { FormNode, ProcessTree } from "./processTree";
import { processManagerTestIds } from "./testIds";

export interface ProcessTreeViewProps {
	tree: ProcessTree;
	/** The key of the chosen node (`form_id` of a main form, `form_value_id` of an entry). */
	selectedKey: string | undefined;
	/** Called with the key of a node the user chose; not for the node that is already chosen. */
	onSelect(key: string): void;
}

/** The key of a node: what `form` in the address carries for it. */
const keyOf = (node: FormNode, main: boolean) => (main ? node.form_id : node.form_value_id!);
/** Item ids of subform fields; they cannot be chosen. */
const subformItemId = (parentKey: string, fieldId: string) => `subform:${parentKey}:${fieldId}`;

/** The ids of all items, so that the tree starts fully expanded. */
function allItemIds(tree: ProcessTree): string[] {
	const ids: string[] = [];
	const walk = (node: FormNode, main: boolean) => {
		const key = keyOf(node, main);
		ids.push(key);
		for (const subform of node.subforms) {
			ids.push(subformItemId(key, subform.field_id));
			subform.entries.forEach((entry) => walk(entry, false));
		}
	};
	tree.forms.forEach((form) => walk(form, true));
	return ids;
}

/** Puts a test id on the clickable row of an item. */
const rowProps = (testId: string) => ({ content: { "data-testid": testId } as Record<string, string> });

function NodeItem({ node, main }: { node: FormNode; main: boolean }): ReactNode {
	const key = keyOf(node, main);
	return (
		<TreeItem itemId={key} label={node.label} slotProps={rowProps(processManagerTestIds.treeNode(key))}>
			{node.subforms.map((subform) => (
				<TreeItem
					key={subform.field_id}
					itemId={subformItemId(key, subform.field_id)}
					label={subform.label}
					slotProps={rowProps(processManagerTestIds.treeSubform(key, subform.field_id))}
				>
					{subform.entries.map((entry) => (
						<NodeItem key={entry.form_value_id} node={entry} main={false} />
					))}
				</TreeItem>
			))}
		</TreeItem>
	);
}

/**
 * The skeleton of a process as a tree: main forms, below them their subform
 * fields, below those the entries, at any depth. A click on a main form or an
 * entry chooses it; subform fields only group. It starts fully expanded and
 * expands or collapses through the arrow only, so that a click always chooses.
 * The chosen node comes from outside (the address); the tree keeps none.
 */
export function ProcessTreeView({ tree, selectedKey, onSelect }: ProcessTreeViewProps) {
	const expanded = useMemo(() => allItemIds(tree), [tree]);
	return (
		<SimpleTreeView
			data-testid={processManagerTestIds.processTree}
			defaultExpandedItems={expanded}
			expansionTrigger="iconContainer"
			selectedItems={selectedKey ?? null}
			onSelectedItemsChange={(_event, itemId) => {
				if (itemId !== null && !itemId.startsWith("subform:") && itemId !== selectedKey) onSelect(itemId);
			}}
		>
			{tree.forms.map((form) => (
				<NodeItem key={form.form_id} node={form} main />
			))}
		</SimpleTreeView>
	);
}
