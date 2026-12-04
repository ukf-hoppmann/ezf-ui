import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import { Box, IconButton, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { nodeActions } from "./nodeActions";
import type { FormNode, ProcessTree } from "../tree/processTree";
import { processManagerTestIds } from "../testIds";

export interface EntryActionsBarProps {
	tree: ProcessTree;
	/** The node whose form is shown. */
	node: FormNode;
	/** Called with the key of the saved entry to copy. */
	onCopy(key: string): void;
	/** The process is only shown: what changes data (copying) is left out; the bar keeps its height. */
	readOnly?: boolean;
}

/**
 * The actions for the form that is shown, in the head of the form: copy the
 * entry. A new entry is started with the button of the subform field in the
 * form. The bar has a fixed height, so the place around it does not jump when
 * actions come and go. What cannot be done yet (the entry is not saved) is
 * greyed out with the reason in its tooltip; what can never be done (copying a
 * main form, or in a field with only one entry) is left out.
 */
export function EntryActionsBar({ tree, node, onCopy, readOnly = false }: EntryActionsBarProps) {
	const { t } = useTranslation("process-manager");
	const actions = nodeActions(tree, node, readOnly);
	const ids = processManagerTestIds;

	return (
		<Box role="toolbar" aria-label={t("tree.actions")} data-testid={ids.entryActions} sx={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 0.5, minHeight: 32, minWidth: 32 }}>
			{actions.copy !== "none" && (
				<Tooltip title={actions.copy === "ready" ? t("subform.copyEntryHint") : t("subform.copyUnsaved")}>
					<span>
						<IconButton size="small" aria-label={t("subform.copyEntry")} disabled={actions.copy === "unsaved"} data-testid={ids.entryActionCopy} onClick={() => onCopy(actions.key)}>
							<ContentCopyOutlinedIcon fontSize="small" />
						</IconButton>
					</span>
				</Tooltip>
			)}
		</Box>
	);
}
