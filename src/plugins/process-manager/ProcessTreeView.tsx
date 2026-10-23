import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import { Box, IconButton, Tooltip } from "@mui/material";
import { alpha, type Theme } from "@mui/material/styles";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { FormNode, ProcessTree } from "./processTree";
import { canAddEntry } from "./provisionalEntries";
import { allItemIds, keyOf, rootItemId, subformItemId } from "./treeItems";
import { processManagerTestIds } from "./testIds";
import { RowText } from "./TreeText";

/** A process as a row of the tree. */
export interface ProcessRoot {
	id: string;
	label: ReactNode;
	open: boolean;
}

export interface ProcessTreeViewProps {
	/** The skeleton of the open process; missing while it loads. */
	tree: ProcessTree | undefined;
	/** The key of the chosen node (`form_id` of a main form, `form_value_id` of an entry). */
	selectedKey?: string;
	/** The key of the node whose form has unsaved changes; it gets a marker. */
	unsavedKey?: string;
	/** Called with the key of a node and the id of one of its subform fields when the user chose „+“ there; without it the tree shows no „+“. */
	onAddEntry?(parentKey: string, fieldId: string): void;
	/** Called with the key of a saved entry when the user chose its copy symbol; without it the tree shows no such symbol. The symbol is greyed out in a field that takes only one entry. */
	onCopyEntry?(key: string): void;
	/** Rows above the forms, one per process; the forms hang below the one that is `open`. Without them the tree starts at the forms. */
	roots?: ProcessRoot[];
	/** Called with the id of a root row the user chose. */
	onSelectRoot?(id: string): void;
	/** The expanded items (ids as in `rootItemId`, `subformItemId`, and the keys of nodes); without them the tree starts fully expanded and keeps the state itself. */
	expandedItems?: string[];
	onExpandedItemsChange?(items: string[]): void;
	/** For a tree next to another one: no test ids on the tree and its nodes, so that nothing exists twice (the rows of the processes keep theirs). */
	compare?: boolean;
	/** Called with the key of a node the user chose; not for the node that is already chosen. */
	onSelect(key: string): void;
}

/** Puts a test id on the clickable row of an item. */
const rowProps = (testId: string | undefined) => ({ content: { "data-testid": testId } as Record<string, string | undefined> });

type RowKind = "form" | "subform" | "entry";
const icons = { form: DescriptionOutlinedIcon, subform: FolderOutlinedIcon, entry: DescriptionOutlinedIcon };

/** Whether the tree has no test ids (`compare`). */
const CompareContext = createContext(false);
/** The test id of an element, none in a tree for comparison. */
const useTestId = () => {
	const compare = useContext(CompareContext);
	return (id: string) => (compare ? undefined : id);
};

/** The label of a row: an icon for its kind, the text, and for a subform field the number of its entries. */
function RowLabel({
	kind,
	itemId,
	text,
	count,
	unsaved,
	add,
	copy,
}: {
	kind: RowKind;
	itemId: string;
	text: string;
	count?: { value: number; testId: string };
	unsaved?: boolean;
	add?: { testId: string; onClick(): void };
	copy?: { testId: string; disabled: boolean; onClick(): void };
}) {
	const { t } = useTranslation("process-manager");
	const testId = useTestId();
	const Icon = icons[kind];
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
			<Icon
				className="process-tree-icon"
				data-testid={testId(processManagerTestIds.treeIcon(itemId))}
				data-kind={kind}
				sx={{ fontSize: 18, color: "text.secondary", flexShrink: 0 }}
			/>
			<RowText text={text} sx={kind === "form" ? { fontWeight: 500 } : kind === "subform" ? { fontSize: "0.8125rem", color: "text.secondary" } : undefined} />
			{unsaved && (
				<Box
					component="span"
					role="img"
					aria-label={t("form.stateUnsaved")}
					title={t("form.stateUnsaved")}
					data-testid={testId(processManagerTestIds.treeUnsaved(itemId))}
					sx={{ ml: "auto", width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main", flexShrink: 0 }}
				/>
			)}
			{count && (
				<Box
					component="span"
					data-testid={testId(count.testId)}
					sx={{ ml: "auto", px: 0.75, lineHeight: "18px", fontSize: "0.6875rem", borderRadius: 2, border: 1, borderColor: "divider", color: "text.secondary", flexShrink: 0 }}
				>
					{count.value}
				</Box>
			)}
			{copy && (
				<Tooltip title={copy.disabled ? t("subform.copyOnlyOne") : t("subform.copyEntry")}>
					{/* A greyed-out button takes no pointer events: the wrapper shows the tooltip and keeps the click from choosing the row. */}
					<span style={{ display: "inline-flex", flexShrink: 0 }} onClick={(event) => event.stopPropagation()}>
						<IconButton
							size="small"
							aria-label={t("subform.copyEntry")}
							disabled={copy.disabled}
							data-testid={testId(copy.testId)}
							data-disabled={copy.disabled}
							sx={{ p: 0.25 }}
							onClick={(event) => {
								event.stopPropagation();
								copy.onClick();
							}}
						>
							<ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />
						</IconButton>
					</span>
				</Tooltip>
			)}
			{add && (
				<IconButton
					size="small"
					aria-label={t("subform.newEntry")}
					title={t("subform.newEntry")}
					data-testid={testId(add.testId)}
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

interface NodeItemProps {
	node: FormNode;
	main: boolean;
	unsavedKey: string | undefined;
	onAddEntry: ProcessTreeViewProps["onAddEntry"];
	onCopyEntry: ProcessTreeViewProps["onCopyEntry"];
	/** Whether the field the entry belongs to takes no other entry. */
	copyDisabled?: boolean;
}

function NodeItem({ node, main, unsavedKey, onAddEntry, onCopyEntry, copyDisabled = false }: NodeItemProps): ReactNode {
	const key = keyOf(node, main);
	const testId = useTestId();
	// Only a saved entry can be copied: a main form has no field to put the copy in, and a provisional entry is not saved.
	const copy = onCopyEntry && !main && !node.provisional ? { testId: processManagerTestIds.treeCopyEntry(key), disabled: copyDisabled, onClick: () => onCopyEntry(key) } : undefined;
	return (
		<TreeItem itemId={key} label={<RowLabel kind={main ? "form" : "entry"} itemId={key} text={node.label} unsaved={key === unsavedKey} copy={copy} />} slotProps={rowProps(testId(processManagerTestIds.treeNode(key)))}>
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
						slotProps={rowProps(testId(processManagerTestIds.treeSubform(key, subform.field_id)))}
					>
						{subform.entries.map((entry) => (
							<NodeItem key={entry.form_value_id} node={entry} main={false} unsavedKey={unsavedKey} onAddEntry={onAddEntry} onCopyEntry={onCopyEntry} copyDisabled={!canAddEntry(subform)} />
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
 * depth. An icon tells the kind of each row (forms and entries have the form icon). A click on a main form or an entry
 * chooses it; subform fields only group. It starts fully expanded and expands
 * or collapses through the arrow only, so that a click always chooses. The
 * chosen node comes from outside (the address); the tree keeps none.
 */
export function ProcessTreeView({ tree, selectedKey, unsavedKey, onAddEntry, onCopyEntry, roots, onSelectRoot, expandedItems, onExpandedItemsChange, compare = false, onSelect }: ProcessTreeViewProps) {
	const initiallyExpanded = useMemo(() => (tree ? allItemIds(tree) : []), [tree]);
	const testId = (id: string) => (compare ? undefined : id);
	const forms = tree?.forms.map((form) => <NodeItem key={form.form_id} node={form} main unsavedKey={unsavedKey} onAddEntry={onAddEntry} onCopyEntry={onCopyEntry} />);
	return (
		<CompareContext value={compare}>
			<SimpleTreeView
				data-testid={testId(processManagerTestIds.processTree)}
				{...(expandedItems ? { expandedItems } : { defaultExpandedItems: initiallyExpanded })}
				onExpandedItemsChange={(_event, items) => onExpandedItemsChange?.(items)}
				expansionTrigger="iconContainer"
				selectedItems={selectedKey ?? null}
				onSelectedItemsChange={(_event, itemId) => {
					if (itemId === null) return;
					const root = roots?.find((entry) => rootItemId(entry.id) === itemId);
					if (root) onSelectRoot?.(root.id);
					else if (!itemId.startsWith("subform:") && itemId !== selectedKey) onSelect(itemId);
				}}
				sx={treeStyle}
			>
				{roots
					? roots.map((root) => (
							<TreeItem key={root.id} itemId={rootItemId(root.id)} label={root.label} slotProps={rowProps(processManagerTestIds.treeRoot(root.id))}>
								{root.open && forms}
							</TreeItem>
						))
					: forms}
			</SimpleTreeView>
		</CompareContext>
	);
}
