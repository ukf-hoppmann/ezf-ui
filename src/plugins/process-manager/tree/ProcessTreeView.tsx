import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import { Box } from "@mui/material";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TreeRow, treeStyle } from "../../../shared";
import { entriesOf, type FormNode, type ProcessTree } from "./processTree";
import { allItemIds, keyOf, subformItemId } from "./treeItems";
import { processManagerTestIds } from "../testIds";

export interface ProcessTreeViewProps {
	/** The skeleton of the open process; missing while it loads. */
	tree: ProcessTree | undefined;
	/** The key of the chosen node (`form_id` of a main form, `form_value_id` of an entry). */
	selectedKey?: string;
	/** The key of the node whose form has unsaved changes; it gets a marker. */
	unsavedKey?: string;
	/** Called with the key of a node the user chose; not for the node that is already chosen. */
	onSelect(key: string): void;
}

/** Puts a test id on the clickable row of an item. */
const rowProps = (testId: string) => ({ content: { "data-testid": testId } as Record<string, string> });

type RowKind = "form" | "subform" | "entry";
const icons = { form: DescriptionOutlinedIcon, subform: FolderOutlinedIcon, entry: DescriptionOutlinedIcon };

/** The label of a row: an icon for its kind, the text, and for a subform field the number of its entries. */
function RowLabel({
	kind,
	itemId,
	text,
	count,
	unsaved,
}: {
	kind: RowKind;
	itemId: string;
	text: string;
	count?: { value: number; testId: string };
	unsaved?: boolean;
}) {
	const { t } = useTranslation("process-manager");
	const Icon = icons[kind];
	const right = unsaved ? (
		<Box
			component="span"
			role="img"
			aria-label={t("form.stateUnsaved")}
			title={t("form.stateUnsaved")}
			data-testid={processManagerTestIds.treeUnsaved(itemId)}
			sx={{ ml: "auto", width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main", flexShrink: 0 }}
		/>
	) : count ? (
		<Box
			component="span"
			data-testid={count.testId}
			sx={{ ml: "auto", px: 0.75, lineHeight: "18px", fontSize: "0.6875rem", borderRadius: 2, border: 1, borderColor: "divider", color: "text.secondary", flexShrink: 0 }}
		>
			{count.value}
		</Box>
	) : undefined;
	return (
		<TreeRow
			icon={Icon}
			iconProps={{ "data-testid": processManagerTestIds.treeIcon(itemId), "data-kind": kind }}
			text={text}
			textSx={kind === "form" ? { fontWeight: 500 } : kind === "subform" ? { fontSize: "0.8125rem", color: "text.secondary" } : undefined}
			expandedTestId={processManagerTestIds.treeNameExpanded}
			right={right}
		/>
	);
}

function NodeItem({ node, main, unsavedKey }: { node: FormNode; main: boolean; unsavedKey: string | undefined }): ReactNode {
	const key = keyOf(node, main);
	return (
		<TreeItem itemId={key} label={<RowLabel kind={main ? "form" : "entry"} itemId={key} text={node.form_label} unsaved={key === unsavedKey} />} slotProps={rowProps(processManagerTestIds.treeNode(key))}>
			{(node.form_fields ?? []).map((subform) => {
				const itemId = subformItemId(key, subform.field_id);
				return (
					<TreeItem
						key={subform.field_id}
						itemId={itemId}
						label={
							<RowLabel
								kind="subform"
								itemId={itemId}
								text={subform.field_label}
								count={{ value: entriesOf(subform).filter((entry) => !entry.provisional).length, testId: processManagerTestIds.treeSubformCount(key, subform.field_id) }}
							/>
						}
						slotProps={rowProps(processManagerTestIds.treeSubform(key, subform.field_id))}
					>
						{entriesOf(subform).map((entry) => (
							<NodeItem key={entry.form_value_id} node={entry} main={false} unsavedKey={unsavedKey} />
						))}
					</TreeItem>
				);
			})}
		</TreeItem>
	);
}

/**
 * The skeleton of a process as a tree: main forms, below them their subform
 * fields with the number of their entries, below those the entries, at any
 * depth. An icon tells the kind of each row (forms and entries have the form icon). A click on a main form or an entry
 * chooses it; subform fields only group. It starts fully expanded and expands
 * or collapses through the arrow only, so that a click always chooses. The
 * chosen node comes from outside (the address); the tree keeps none.
 */
export function ProcessTreeView({ tree, selectedKey, unsavedKey, onSelect }: ProcessTreeViewProps) {
	const initiallyExpanded = useMemo(() => (tree ? allItemIds(tree) : []), [tree]);
	return (
		<SimpleTreeView
			data-testid={processManagerTestIds.processTree}
			defaultExpandedItems={initiallyExpanded}
			expansionTrigger="iconContainer"
			selectedItems={selectedKey ?? null}
			onSelectedItemsChange={(_event, itemId) => {
				if (itemId !== null && !itemId.startsWith("subform:") && itemId !== selectedKey) onSelect(itemId);
			}}
			sx={treeStyle}
		>
			{tree?.forms.map((form) => <NodeItem key={form.form_id} node={form} main unsavedKey={unsavedKey} />)}
		</SimpleTreeView>
	);
}
