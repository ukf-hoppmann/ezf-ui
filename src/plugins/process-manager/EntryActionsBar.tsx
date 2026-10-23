import AddIcon from "@mui/icons-material/Add";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import { Box, IconButton, Menu, MenuItem, Tooltip } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useEntryActions } from "./entryActions";
import { nodeActions } from "./nodeActions";
import type { FormNode, ProcessTree } from "./processTree";
import { processManagerTestIds, type ActionsPlace } from "./testIds";

export interface EntryActionsBarProps {
	tree: ProcessTree;
	/** The node whose form is shown. */
	node: FormNode;
	/** Where the bar stands; it only tells the test ids apart while the bar is shown in several places. */
	place: ActionsPlace;
	/** Whether the bar has the „+“ for a new entry; the head of the form leaves it out, because the subform field in the form has its own button. */
	withAdd?: boolean;
	/** Called with the key of the saved entry to copy. */
	onCopy(key: string): void;
}

/**
 * The actions for the form that is shown: copy the entry, and start a new
 * entry in a subform field of the node (a menu when it has several). The bar
 * has a fixed height, so the place around it does not jump when actions come
 * and go. What cannot be done yet (the node is not saved) is greyed out with
 * the reason in its tooltip; what can never be done (copying in a field with
 * only one entry) is left out.
 */
export function EntryActionsBar({ tree, node, place, withAdd = true, onCopy }: EntryActionsBarProps) {
	const { t } = useTranslation("process-manager");
	const entryActions = useEntryActions();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const actions = nodeActions(tree, node);
	const ids = processManagerTestIds;
	const [first] = actions.add;
	const addTitle = actions.addBlocked ? t("subform.addBlocked") : actions.add.length === 1 ? t("subform.newEntryIn", { field: first!.label }) : t("subform.newEntry");

	return (
		<Box role="toolbar" aria-label={t("tree.actions")} data-testid={ids.entryActions(place)} sx={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 0.5, minHeight: 32, minWidth: 32 }}>
			{actions.copy !== "none" && (
				<Tooltip title={actions.copy === "ready" ? t("subform.copyEntryHint") : t("subform.copyUnsaved")}>
					<span>
						<IconButton size="small" aria-label={t("subform.copyEntry")} disabled={actions.copy === "unsaved"} data-testid={ids.entryActionCopy(place)} onClick={() => onCopy(actions.key)}>
							<ContentCopyOutlinedIcon fontSize="small" />
						</IconButton>
					</span>
				</Tooltip>
			)}
			{withAdd && entryActions && actions.add.length > 0 && (
				<>
					<Tooltip title={addTitle}>
						<span>
							<IconButton
								size="small"
								aria-label={t("subform.newEntry")}
								aria-haspopup={actions.add.length > 1 ? "menu" : undefined}
								disabled={actions.addBlocked}
								data-testid={ids.entryActionAdd(place)}
								onClick={(event) => (actions.add.length === 1 ? entryActions.startEntry(actions.key, first!.fieldId) : setMenuAnchor(event.currentTarget))}
							>
								<AddIcon fontSize="small" />
							</IconButton>
						</span>
					</Tooltip>
					<Menu anchorEl={menuAnchor} open={menuAnchor !== null} onClose={() => setMenuAnchor(null)}>
						{actions.add.map((target) => (
							<MenuItem
								key={target.fieldId}
								data-testid={ids.entryActionAddOption(place, target.fieldId)}
								onClick={() => {
									setMenuAnchor(null);
									entryActions.startEntry(actions.key, target.fieldId);
								}}
							>
								{t("subform.newEntryIn", { field: target.label })}
							</MenuItem>
						))}
					</Menu>
				</>
			)}
		</Box>
	);
}
