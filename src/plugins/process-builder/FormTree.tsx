import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { Box, Typography } from "@mui/material";
import { alpha, type Theme } from "@mui/material/styles";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { useMemo, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { useTranslation } from "react-i18next";
import { useDroppable } from "@dnd-kit/core";
import { DragItem } from "./dnd/DragItem";
import { useDropMark, type DropMark } from "./dnd/dropMark";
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
	"& .MuiTreeItem-content[data-drop-target]": {
		bgcolor: alpha(theme.palette.primary.main, 0.2),
		outline: `2px dashed ${theme.palette.primary.main}`,
		outlineOffset: -2,
	},
	"& .MuiTreeItem-content[data-selected], & .MuiTreeItem-content[data-selected][data-focused]": {
		bgcolor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
		color: "primary.main",
		boxShadow: `inset 3px 0 0 ${theme.palette.primary.main}`,
		borderTopLeftRadius: 0,
		borderBottomLeftRadius: 0,
	},
});

function Row({ node, marked, handle, targetRef }: { node: FormTreeNode; marked: boolean; handle: ReactNode; targetRef: Ref<HTMLElement> }) {
	const { t } = useTranslation("process-builder");
	const text = node.label.trim() === "" ? t("tree.unnamed") : node.label;
	return (
		<Box ref={targetRef} sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
			{handle}
			<DescriptionOutlinedIcon sx={{ fontSize: 18, color: marked ? "error.main" : "text.secondary", flexShrink: 0 }} />
			<Typography variant="body2" noWrap title={text} sx={{ color: marked ? "error.main" : undefined, fontStyle: node.label.trim() === "" ? "italic" : undefined }}>
				{text}
			</Typography>
		</Box>
	);
}

type Root = { ref: Ref<HTMLElement>; style: CSSProperties };

/** One row of the tree. It shows a mark while something may be dropped on it (`isOver`) and for a moment after a drop. */
function Item({ node, marks, handle, root }: { node: FormTreeNode; marks: ReadonlySet<string>; handle: ReactNode; root: Root }) {
	const marked = marks.has(node.id);
	// The row alone is the target (not the whole branch with the nodes below), so that the pointer over a subform does not hit its parent.
	const { setNodeRef, isOver } = useDroppable({ id: `${node.id}.target`, data: { kind: "formTarget", formId: node.id } });
	const mark: DropMark | undefined = useDropMark(node.id, isOver);
	return (
		<TreeItem
			itemId={node.id}
			label={<Row node={node} marked={marked} handle={handle} targetRef={setNodeRef} />}
			slotProps={{
				content: {
					"data-testid": processBuilderTestIds.treeItem(node.id),
					"data-problem": String(marked),
					...(mark ? { "data-drop-target": mark } : {}),
				} as Record<string, string>,
				root: root as unknown as Record<string, unknown>,
			}}
		>
			{node.children.map((child) => (
				<Node key={child.id} node={child} marks={marks} />
			))}
		</TreeItem>
	);
}

/**
 * A main form is sorted among the main forms (its subforms travel with it); a
 * subform is dragged to move its field, and is not sorted: its order is the order
 * of the fields (spec STORY-018, sections 3 and 4). Every row is also a target (`formTarget`) for fields, subforms, and new fields.
 */
function Node({ node, marks }: { node: FormTreeNode; marks: ReadonlySet<string> }) {
	if (node.kind === "form") {
		return (
			<SortableItem id={node.id} data={{ kind: "form", formId: node.id }}>
				{({ handle, ref, style }) => <Item node={node} marks={marks} handle={handle} root={{ ref, style }} />}
			</SortableItem>
		);
	}
	return (
		<DragItem id={node.id} data={{ kind: "subform", formId: node.id, fieldId: node.fieldId ?? "" }}>
			{({ handle, ref, style }) => <Item node={node} marks={marks} handle={handle} root={{ ref, style }} />}
		</DragItem>
	);
}

/**
 * The tree of the forms of the draft: the main forms and, nested below the
 * form, the subform of each subform field, named like the field (spec
 * STORY-017, section 7). A click chooses the form (`useFormSelection`); the
 * arrow expands and collapses. Forms with problems after a refused save are marked.
 * The main forms can be sorted by their handle (inside the `BuilderDnd` of the
 * page), and fields and subforms dragged onto a form move into it.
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
