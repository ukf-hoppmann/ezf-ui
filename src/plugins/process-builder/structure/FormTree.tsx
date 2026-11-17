import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { alpha, type Theme } from "@mui/material/styles";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import { Box, IconButton } from "@mui/material";
import {
	Fragment,
	useCallback,
	useMemo,
	useState,
	type CSSProperties,
	type ReactNode,
	type Ref,
} from "react";
import { useTranslation } from "react-i18next";
import { useDroppable } from "@dnd-kit/core";
import { TreeRow, treeStyle as sharedTreeStyle } from "../../../shared";
import { HintTooltip } from "../editor/HintTooltip";
import { DragItem } from "../dnd/DragItem";
import { useDropListener } from "../dnd/dropEvents";
import { useDropMark, useLineMark, type DropMark } from "../dnd/dropMark";
import { SortableItem } from "../dnd/SortableItem";
import {
	buildFormTree,
	markedForms,
	type FormTreeNode,
} from "../model/formTree";
import { processBuilderTestIds } from "../testIds";
import { useFormSelection } from "../selection/useFormSelection";
import { useTemplateDraft } from "../templates/useTemplateDraft";

const allIds = (nodes: readonly FormTreeNode[]): string[] =>
	nodes.flatMap((node) => [node.id, ...allIds(node.children)]);

const rowActionClass = "form-tree-row-action";

/** The look of the tree: the shared one, and the mark of the form that something may be dropped on. */
const treeStyle = (theme: Theme) => ({
	...sharedTreeStyle(theme),
	// The icon at the end of a main form shows while the pointer is over the row, on the chosen row, and with the focus in the row.
	[`& .${rowActionClass}`]: { opacity: 0 },
	[`& .MuiTreeItem-content:hover .${rowActionClass}, & .MuiTreeItem-content[data-selected] .${rowActionClass}, & .MuiTreeItem-content:focus-within .${rowActionClass}, & .${rowActionClass}:focus-visible`]:
		{ opacity: 1 },
	"& .MuiTreeItem-content[data-drop-target]": {
		bgcolor: alpha(theme.palette.primary.main, 0.2),
		outline: `2px dashed ${theme.palette.primary.main}`,
		outlineOffset: -2,
	},
});

function Row({
	node,
	marked,
	handle,
	targetRef,
}: {
	node: FormTreeNode;
	marked: boolean;
	handle: ReactNode;
	targetRef: Ref<HTMLElement>;
}) {
	const { t } = useTranslation("process-builder");
	const { actions } = useTemplateDraft();
	const text = node.label.trim() === "" ? t("tree.unnamed") : node.label;
	// Only a main form has the icon; a subform goes with its field. A click on it neither chooses the row nor starts a drag.
	const stop = (event: { stopPropagation(): void }) =>
		event.stopPropagation();
	const remove =
		node.kind === "form" ? (
			<HintTooltip title={t("form.removeHint")}>
				<IconButton
					size="small"
					className={rowActionClass}
					aria-label={t("form.remove")}
					onClick={(event) => {
						stop(event);
						actions.removeForm(node.id);
					}}
					onPointerDown={stop}
					onKeyDown={stop}
					data-testid={processBuilderTestIds.treeRemoveButton(
						node.id,
					)}
					sx={{ ml: "auto", p: 0.25 }}
				>
					<DeleteOutlinedIcon sx={{ fontSize: 18 }} />
				</IconButton>
			</HintTooltip>
		) : undefined;
	return (
		<TreeRow
			rowRef={targetRef}
			left={handle}
			icon={DescriptionOutlinedIcon}
			iconColor={marked ? "error.main" : undefined}
			text={text}
			textSx={{
				color: marked ? "error.main" : undefined,
				fontStyle: node.label.trim() === "" ? "italic" : undefined,
			}}
			expandedTestId={processBuilderTestIds.treeNameExpanded}
			right={remove}
		/>
	);
}

type Root = { ref: Ref<HTMLElement>; style: CSSProperties };

/** One row of the tree. It shows a mark while something may be dropped on it (`isOver`) and for a moment after a drop. */
function Item({
	node,
	marks,
	handle,
	root,
	mainIndex,
}: {
	node: FormTreeNode;
	marks: ReadonlySet<string>;
	handle: ReactNode;
	root: Root;
	mainIndex: number;
}) {
	const marked = marks.has(node.id);
	// The row alone is the target (not the whole branch with the nodes below), so that the pointer over a subform does not hit its parent.
	const { setNodeRef: setTargetRef, isOver } = useDroppable({
		id: `${node.id}.target`,
		data: { kind: "formTarget", formId: node.id },
	});
	// A row of a subform also stands for the line behind its main form: the block „Formular“ dropped on it becomes the next main form.
	const { setNodeRef: setAfterRef } = useDroppable({
		id: `${node.id}.after`,
		disabled: node.kind !== "subform",
		data: { kind: "formGap", index: mainIndex + 1 },
	});
	const setNodeRef = useCallback(
		(element: HTMLElement | null) => {
			setTargetRef(element);
			setAfterRef(element);
		},
		[setTargetRef, setAfterRef],
	);
	const mark: DropMark | undefined = useDropMark(node.id, isOver);
	return (
		<TreeItem
			itemId={node.id}
			label={
				<Row
					node={node}
					marked={marked}
					handle={handle}
					targetRef={setNodeRef}
				/>
			}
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
				<Node
					key={child.id}
					node={child}
					marks={marks}
					mainIndex={mainIndex}
				/>
			))}
		</TreeItem>
	);
}

/**
 * A main form is sorted among the main forms (its subforms travel with it); a
 * subform is dragged to move its field, and is not sorted: its order is the order
 * of the fields (spec STORY-018, sections 3 and 4). Every row is also a target (`formTarget`) for fields, subforms, and new fields.
 */
function Node({
	node,
	marks,
	mainIndex,
}: {
	node: FormTreeNode;
	marks: ReadonlySet<string>;
	mainIndex: number;
}) {
	if (node.kind === "form") {
		return (
			<SortableItem id={node.id} data={{ kind: "form", formId: node.id }}>
				{({ handle, ref, style }) => (
					<Item
						node={node}
						marks={marks}
						handle={handle}
						root={{ ref, style }}
						mainIndex={mainIndex}
					/>
				)}
			</SortableItem>
		);
	}
	return (
		<DragItem
			id={node.id}
			data={{
				kind: "subform",
				formId: node.id,
				fieldId: node.fieldId ?? "",
			}}
		>
			{({ handle, ref, style }) => (
				<Item
					node={node}
					marks={marks}
					handle={handle}
					root={{ ref, style }}
					mainIndex={mainIndex}
				/>
			)}
		</DragItem>
	);
}

/**
 * The line on the level of the main forms where the block „Formular“ becomes a
 * main form, in front of the main form with this index (`count` for the end).
 * It is thin and invisible, and shows a bar while the block is over it (here or
 * over a subform row that stands for it).
 */
function Gap({ index }: { index: number }) {
	const { setNodeRef } = useDroppable({
		id: `gap.${index}`,
		data: { kind: "formGap", index },
	});
	const marked = useLineMark(index);
	return (
		<Box
			component="li"
			role="presentation"
			ref={setNodeRef}
			data-testid={processBuilderTestIds.formGap(index)}
			data-drop-target={marked ? "over" : undefined}
			sx={{ position: "relative", height: 8, listStyle: "none" }}
		>
			{marked && (
				<Box
					sx={{
						position: "absolute",
						left: 0,
						right: 0,
						top: 2,
						height: 4,
						borderRadius: 2,
						bgcolor: "primary.main",
					}}
				/>
			)}
		</Box>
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
	const marks = useMemo(
		() => markedForms(template, problems),
		[template, problems],
	);
	const ids = useMemo(() => allIds(nodes), [nodes]);
	// A main form dropped from the building block „Formular“ (or brought back from „Entfernt“) is chosen at once; after a removed form became a subform field the form of the list stays shown.
	useDropListener((result) => {
		if (result.addedFormId !== undefined) select(result.addedFormId);
		else if (result.showFormId !== undefined) select(result.showFormId);
	});

	// Everything starts expanded; only what the user collapsed stays collapsed, so that new forms show up.
	const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
	const expanded = ids.filter((id) => !collapsed.has(id));

	return (
		<SimpleTreeView
			data-testid={processBuilderTestIds.tree}
			expansionTrigger="iconContainer"
			expandedItems={expanded}
			onExpandedItemsChange={(_event, open) =>
				setCollapsed(new Set(ids.filter((id) => !open.includes(id))))
			}
			selectedItems={selectedId ?? null}
			onSelectedItemsChange={(_event, itemId) => {
				if (itemId !== null && itemId !== selectedId) select(itemId);
			}}
			sx={treeStyle}
		>
			<SortableContext
				items={nodes.map((node) => node.id)}
				strategy={verticalListSortingStrategy}
			>
				{nodes.map((node, index) => (
					<Fragment key={node.id}>
						<Gap index={index} />
						<Node node={node} marks={marks} mainIndex={index} />
					</Fragment>
				))}
				<Gap index={nodes.length} />
			</SortableContext>
		</SimpleTreeView>
	);
}
