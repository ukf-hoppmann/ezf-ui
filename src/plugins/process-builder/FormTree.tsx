import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import { Box, Typography } from "@mui/material";
import { alpha, type Theme } from "@mui/material/styles";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { useMemo, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { SortableItem } from "./dnd/SortableItem";
import { buildFormTree, markedForms, type FormTreeNode } from "./model/formTree";
import { processBuilderTestIds } from "./testIds";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "./useTemplateDraft";

const allIds = (nodes: readonly FormTreeNode[]): string[] => nodes.flatMap((node) => [node.id, ...allIds(node.children)]);

/** The look of the tree, from the theme: a guide line for each level, the chosen row in the primary color with a bar on the left. */
const treeStyle = (theme: Theme) => ({
	"& .MuiTreeItem-content": { borderRadius: 1, py: 0.5 },
	"& .MuiTreeItem-groupTransition": {
		ml: 1.5,
		pl: 0.5,
		borderLeft: `1px solid ${theme.palette.divider}`,
	},
	"& .MuiTreeItem-content[data-selected], & .MuiTreeItem-content[data-selected][data-focused]": {
		bgcolor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
		color: "primary.main",
		boxShadow: `inset 3px 0 0 ${theme.palette.primary.main}`,
		borderTopLeftRadius: 0,
		borderBottomLeftRadius: 0,
	},
});

function Row({ node, marked, handle }: { node: FormTreeNode; marked: boolean; handle: ReactNode }) {
	const { t } = useTranslation("process-builder");
	const Icon = node.kind === "form" ? DescriptionOutlinedIcon : FolderOutlinedIcon;
	const text = node.label.trim() === "" ? t("tree.unnamed") : node.label;
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
			{handle}
			<Icon
				sx={{
					fontSize: 18,
					color: marked ? "error.main" : "text.secondary",
					flexShrink: 0,
				}}
			/>
			<Typography
				variant="body2"
				noWrap
				title={text}
				sx={{
					color: marked ? "error.main" : undefined,
					fontStyle: node.label.trim() === "" ? "italic" : undefined,
				}}
			>
				{text}
			</Typography>
		</Box>
	);
}

function Node({ node, marks }: { node: FormTreeNode; marks: ReadonlySet<string> }) {
	const marked = marks.has(node.id);
	const children = node.children.map((child) => <Node key={child.id} node={child} marks={marks} />);
	const item = (handle: ReactNode, root?: { ref: Ref<HTMLElement>; style: CSSProperties }) => (
		<TreeItem
			itemId={node.id}
			label={<Row node={node} marked={marked} handle={handle} />}
			slotProps={{
				content: {
					"data-testid": processBuilderTestIds.treeItem(node.id),
					"data-problem": String(marked),
				} as Record<string, string>,
				...(root ? { root: root as unknown as Record<string, unknown> } : {}),
			}}
		>
			{children}
		</TreeItem>
	);
	// Only main forms are sorted (they carry their subforms along); the order of subforms is the order of the fields (spec STORY-018, section 3).
	if (node.kind !== "form") return item(null);
	return (
		<SortableItem id={node.id} data={{ kind: "form", formId: node.id }}>
			{({ handle, ref, style }) => item(handle, { ref, style })}
		</SortableItem>
	);
}

/**
 * The tree of the forms of the draft: the main forms and, nested below the
 * form, the subform of each subform field, named like the field (spec
 * STORY-017, section 7). A click chooses the form (`useFormSelection`); the
 * arrow expands and collapses. Forms with problems after a refused save are marked.
 * The main forms can be sorted by their handle (inside the `BuilderDnd` of the
 * page); subforms cannot.
 */
export function FormTree() {
	const { template, problems } = useTemplateDraft();
	const { selectedId, select } = useFormSelection();
	const nodes = useMemo(() => buildFormTree(template), [template]);
	const marks = useMemo(() => markedForms(template, problems), [template, problems]);
	const ids = useMemo(() => allIds(nodes), [nodes]);

	// Everything starts expanded; only what the user collapsed stays collapsed, so that new forms show up.
	const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
	const expanded = ids.filter((id) => !collapsed.has(id));

	return (
		<SimpleTreeView
			data-testid={processBuilderTestIds.tree}
			expansionTrigger="iconContainer"
			expandedItems={expanded}
			onExpandedItemsChange={(_event, open) => setCollapsed(new Set(ids.filter((id) => !open.includes(id))))}
			selectedItems={selectedId ?? null}
			onSelectedItemsChange={(_event, itemId) => {
				if (itemId !== null && itemId !== selectedId) select(itemId);
			}}
			sx={treeStyle}
		>
			<SortableContext items={nodes.map((node) => node.id)} strategy={verticalListSortingStrategy}>
				{nodes.map((node) => (
					<Node key={node.id} node={node} marks={marks} />
				))}
			</SortableContext>
		</SimpleTreeView>
	);
}
