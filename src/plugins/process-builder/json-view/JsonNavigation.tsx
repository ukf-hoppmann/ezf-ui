import { Box } from "@mui/material";
import { SimpleTreeView } from "@mui/x-tree-view/SimpleTreeView";
import { TreeItem } from "@mui/x-tree-view/TreeItem";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { useMemo, useState, type ReactNode } from "react";
import { TreeRow, treeStyle } from "../../../shared";
import type { RequestForm } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import { anchorOf } from "./model";

interface NavNode {
	anchor: string;
	label: string;
	removed: boolean;
	children: NavNode[];
}

/** The forms as a tree: a subform hangs under the form of its field, to any depth. */
function navNodes(forms: readonly RequestForm[], showRemoved: boolean): NavNode[] {
	return forms
		.filter((form) => showRemoved || form.active !== false)
		.map((form) => ({
			anchor: anchorOf.form(form.form_id),
			label: form.form_label,
			removed: form.active === false,
			children: navNodes(
				form.form_fields.flatMap((field) => field.child_forms ?? []),
				showRemoved,
			),
		}));
}

const allAnchors = (nodes: readonly NavNode[]): string[] => nodes.flatMap((node) => [node.anchor, ...allAnchors(node.children)]);

function Node({ node }: { node: NavNode }): ReactNode {
	return (
		<TreeItem
			itemId={node.anchor}
			label={<TreeRow icon={DescriptionOutlinedIcon} text={node.label} textSx={node.removed ? { opacity: 0.55, textDecoration: "line-through" } : undefined} />}
			slotProps={{ content: { "data-testid": ids.jsonNavItem(node.anchor) } as Record<string, string> }}
		>
			{node.children.map((child) => (
				<Node key={child.anchor} node={child} />
			))}
		</TreeItem>
	);
}

/**
 * The navigation tree of the forms next to the cards (same look as the tree
 * of the editor): a click on a row brings the cards to that form, a click on
 * the same row again jumps again. Everything starts open; what the user closed stays closed.
 */
export function JsonNavigation({ forms, showRemoved, selected, onSelect }: { forms: readonly RequestForm[]; showRemoved: boolean; selected: string | undefined; onSelect(anchor: string): void }): ReactNode {
	const nodes = useMemo(() => navNodes(forms, showRemoved), [forms, showRemoved]);
	const all = useMemo(() => allAnchors(nodes), [nodes]);
	const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
	return (
		<Box sx={{ height: "100%", minHeight: 0, overflow: "auto", border: 1, borderColor: "divider", borderRadius: 1, p: 0.5 }}>
			<SimpleTreeView
				data-testid={ids.jsonNav}
				expansionTrigger="iconContainer"
				expandedItems={all.filter((anchor) => !collapsed.has(anchor))}
				onExpandedItemsChange={(_event, open) => setCollapsed(new Set(all.filter((anchor) => !open.includes(anchor))))}
				selectedItems={selected !== undefined && all.includes(selected) ? selected : null}
				onItemClick={(_event, anchor) => onSelect(anchor)}
				sx={treeStyle}
			>
				{nodes.map((node) => (
					<Node key={node.anchor} node={node} />
				))}
			</SimpleTreeView>
		</Box>
	);
}
