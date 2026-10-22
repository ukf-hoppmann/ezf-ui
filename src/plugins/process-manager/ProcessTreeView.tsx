import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import AddIcon from "@mui/icons-material/Add";
import { Box, IconButton, Typography } from "@mui/material";
import { alpha, type Theme } from "@mui/material/styles";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { FormNode, ProcessTree } from "./processTree";
import { canAddEntry } from "./provisionalEntries";
import { processManagerTestIds } from "./testIds";

export interface ProcessTreeViewProps {
	tree: ProcessTree;
	/** The key of the chosen node (`form_id` of a main form, `form_value_id` of an entry). */
	selectedKey: string | undefined;
	/** The key of the node whose form has unsaved changes; it gets a marker. */
	unsavedKey?: string;
	/** Called with the key of a node and the id of one of its subform fields when the user chose „+“ there; without it the tree shows no „+“. */
	onAddEntry?(parentKey: string, fieldId: string): void;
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

type RowKind = "form" | "subform" | "entry";
const icons = { form: DescriptionOutlinedIcon, subform: FolderOutlinedIcon, entry: FiberManualRecordIcon };

/** The label of a row: an icon for its kind, the text, and for a subform field the number of its entries. */
function RowLabel({
	kind,
	itemId,
	text,
	count,
	unsaved,
	add,
}: {
	kind: RowKind;
	itemId: string;
	text: string;
	count?: { value: number; testId: string };
	unsaved?: boolean;
	add?: { testId: string; onClick(): void };
}) {
	const { t } = useTranslation("process-manager");
	const Icon = icons[kind];
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
			<Icon
				className="process-tree-icon"
				data-testid={processManagerTestIds.treeIcon(itemId)}
				data-kind={kind}
				sx={{ fontSize: kind === "entry" ? 8 : 18, mx: kind === "entry" ? "5px" : 0, color: "text.secondary", flexShrink: 0 }}
			/>
			<Typography
				variant="body2"
				noWrap
				sx={kind === "form" ? { fontWeight: 500 } : kind === "subform" ? { fontSize: "0.8125rem", color: "text.secondary" } : undefined}
			>
				{text}
			</Typography>
			{unsaved && (
				<Box
					component="span"
					role="img"
					aria-label={t("form.stateUnsaved")}
					title={t("form.stateUnsaved")}
					data-testid={processManagerTestIds.treeUnsaved(itemId)}
					sx={{ ml: "auto", width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main", flexShrink: 0 }}
				/>
			)}
			{count && (
				<Box
					component="span"
					data-testid={count.testId}
					sx={{ ml: "auto", px: 0.75, lineHeight: "18px", fontSize: "0.6875rem", borderRadius: 2, border: 1, borderColor: "divider", color: "text.secondary", flexShrink: 0 }}
				>
					{count.value}
				</Box>
			)}
			{add && (
				<IconButton
					size="small"
					aria-label={t("subform.newEntry")}
					title={t("subform.newEntry")}
					data-testid={add.testId}
					sx={{ p: 0.25, flexShrink: 0 }}
					onClick={(event) => {
						event.stopPropagation();
						add.onClick();
					}}
				>
					<AddIcon sx={{ fontSize: 16 }} />
				</IconButton>
			)}
		</Box>
	);
}

function NodeItem({ node, main, unsavedKey, onAddEntry }: { node: FormNode; main: boolean; unsavedKey: string | undefined; onAddEntry: ProcessTreeViewProps["onAddEntry"] }): ReactNode {
	const key = keyOf(node, main);
	return (
		<TreeItem itemId={key} label={<RowLabel kind={main ? "form" : "entry"} itemId={key} text={node.label} unsaved={key === unsavedKey} />} slotProps={rowProps(processManagerTestIds.treeNode(key))}>
			{node.subforms.map((subform) => {
				const itemId = subformItemId(key, subform.field_id);
				return (
					<TreeItem
						key={subform.field_id}
						itemId={itemId}
						label={
							<RowLabel
								kind="subform"
								itemId={itemId}
								text={subform.label}
								count={{ value: subform.entries.filter((entry) => !entry.provisional).length, testId: processManagerTestIds.treeSubformCount(key, subform.field_id) }}
								add={onAddEntry && canAddEntry(subform) ? { testId: processManagerTestIds.treeAddEntry(key, subform.field_id), onClick: () => onAddEntry(key, subform.field_id) } : undefined}
							/>
						}
						slotProps={rowProps(processManagerTestIds.treeSubform(key, subform.field_id))}
					>
						{subform.entries.map((entry) => (
							<NodeItem key={entry.form_value_id} node={entry} main={false} unsavedKey={unsavedKey} onAddEntry={onAddEntry} />
						))}
					</TreeItem>
				);
			})}
		</TreeItem>
	);
}

/** The look of the tree, from the theme: a guide line for each level, the chosen row in the primary color with a bar on the left. */
const treeStyle = (theme: Theme) => {
	const chosen = alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity);
	const chosenHover = alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity);
	return {
		"& .MuiTreeItem-content": { borderRadius: 1, py: 0.5 },
		"& .MuiTreeItem-groupTransition": { ml: 1.5, pl: 0.5, borderLeft: `1px solid ${theme.palette.divider}` },
		"& .MuiTreeItem-content[data-selected], & .MuiTreeItem-content[data-selected][data-focused]": {
			bgcolor: chosen,
			color: "primary.main",
			boxShadow: `inset 3px 0 0 ${theme.palette.primary.main}`,
			borderTopLeftRadius: 0,
			borderBottomLeftRadius: 0,
		},
		"& .MuiTreeItem-content[data-selected]:hover": { bgcolor: chosenHover },
		"& .MuiTreeItem-content[data-selected] .process-tree-icon": { color: "primary.main" },
	};
};

/**
 * The skeleton of a process as a tree: main forms, below them their subform
 * fields with the number of their entries, below those the entries, at any
 * depth. An icon tells the kind of each row. A click on a main form or an entry
 * chooses it; subform fields only group. It starts fully expanded and expands
 * or collapses through the arrow only, so that a click always chooses. The
 * chosen node comes from outside (the address); the tree keeps none.
 */
export function ProcessTreeView({ tree, selectedKey, unsavedKey, onAddEntry, onSelect }: ProcessTreeViewProps) {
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
			sx={treeStyle}
		>
			{tree.forms.map((form) => (
				<NodeItem key={form.form_id} node={form} main unsavedKey={unsavedKey} onAddEntry={onAddEntry} />
			))}
		</SimpleTreeView>
	);
}
