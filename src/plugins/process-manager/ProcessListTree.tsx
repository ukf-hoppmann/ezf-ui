import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import AddIcon from "@mui/icons-material/Add";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useCurrentPatient } from "../patient";
import { processName } from "./processLabel";
import { formatProcessDate } from "./processes";
import { ProcessTreeView, type ProcessRoot } from "./ProcessTreeView";
import { newProcessValue } from "./processSelection";
import { TemplateMenu } from "./TemplateMenu";
import { processManagerTestIds } from "./testIds";
import { allItemIds, rootItemId } from "./treeItems";
import { useProcessSelection } from "./useProcessSelection";

/** The skeleton and the chosen node as for `ProcessTreeView`; all of it is missing where no process is open (no process yet, an unknown one). */
type TreeProps = Partial<Pick<ComponentProps<typeof ProcessTreeView>, "tree" | "selectedKey" | "unsavedKey" | "onSelect">> & {
	/** The actions for the shown form (`EntryActionsBar`), left of the „+“ for a new process. */
	actions?: ReactNode;
};

/** The label of the row of a process: the icon, name and date. */
function ProcessRowLabel({ text, chosen }: { text: string; chosen: boolean }) {
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
			<AccountTreeOutlinedIcon sx={{ fontSize: 18, color: chosen ? "primary.main" : "text.secondary", flexShrink: 0 }} />
			<Typography variant="body2" noWrap sx={{ fontWeight: chosen ? 700 : 500 }}>
				{text}
			</Typography>
		</Box>
	);
}

/**
 * The processes of the patient as the top level of a tree, the newest first,
 * all closed except the chosen one, which shows its forms as `ProcessTreeView`
 * does. A click on another process chooses it (through `useProcessSelection`),
 * so that it opens and the chosen one closes. Above the tree: a „+“ for a new process
 * (the templates; a new process stands on top of the list until it is saved)
 * and „Alles einklappen“, which closes the chosen process too; the form next to
 * the tree stays. It starts with the chosen process open, and starts so again
 * when another process is chosen.
 */
export function ProcessListTree(props: TreeProps) {
	const { selection, processes = [], select, startNew, processValueId } = useProcessSelection();
	const patientFound = useCurrentPatient().status === "found";
	const chosenId = selection.status === "existing" ? selection.process.process_value_id : selection.status === "new" ? newProcessValue : undefined;
	// `processValueId` of a new process changes with every new start, so a second new process starts open as well.
	return <OpenProcessList key={`${chosenId}:${processValueId}`} {...props} chosenId={chosenId} patientFound={patientFound} processes={processes} select={select} startNew={startNew} />;
}

const noop = () => {};

function OpenProcessList({
	tree,
	onSelect = noop,
	actions,
	chosenId,
	patientFound,
	processes,
	select,
	startNew,
	...treeProps
}: TreeProps & {
	chosenId: string | undefined;
	patientFound: boolean;
	processes: NonNullable<ReturnType<typeof useProcessSelection>["processes"]>;
	select(id: string): void;
	startNew(templateId: string): void;
}) {
	const { t } = useTranslation("process-manager");
	const { selection } = useProcessSelection();
	const [templateAnchor, setTemplateAnchor] = useState<HTMLElement | null>(null);
	const [expanded, setExpanded] = useState<string[]>(() => (chosenId === undefined ? [] : [rootItemId(chosenId)]));
	// The skeleton of the chosen process arrives after the process itself: its forms and entries open with it, unless the user closed the process by then.
	const seeded = useRef(false);
	useEffect(() => {
		if (!tree || seeded.current) return;
		seeded.current = true;
		setExpanded((current) => (chosenId !== undefined && current.includes(rootItemId(chosenId)) ? [...new Set([...current, ...allItemIds(tree)])] : current));
	}, [tree, chosenId]);
	const roots = useMemo((): ProcessRoot[] => {
		const list: ProcessRoot[] = processes.map((process) => ({
			id: process.process_value_id!,
			label: <ProcessRowLabel text={`${processName(process, t)} · ${formatProcessDate(process.created_at)}`} chosen={process.process_value_id === chosenId} />,
			open: process.process_value_id === chosenId,
		}));
		if (selection.status === "new") {
			list.unshift({ id: newProcessValue, label: <ProcessRowLabel text={t("processSelect.newProcess", { name: processName(selection.template, t) })} chosen />, open: true });
		}
		return list;
	}, [processes, chosenId, selection, t]);

	return (
		<Box sx={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0 }}>
			{/* The head stands still; only the tree below it scrolls, so the buttons never scroll away. */}
			<Box sx={{ flexShrink: 0 }}>
				<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 1 }}>
					<Typography variant="subtitle2" color="text.secondary" data-testid={processManagerTestIds.processListHeading}>
						{t("processList.heading")}
					</Typography>
					<Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
						<Tooltip title={t("processRoot.add")}>
							<span>
								<IconButton
									size="small"
									aria-label={t("processRoot.add")}
									aria-haspopup="menu"
									disabled={!patientFound}
									data-testid={processManagerTestIds.templatePickerButton}
									onClick={(event) => setTemplateAnchor(event.currentTarget)}
								>
									<AddIcon fontSize="small" />
								</IconButton>
							</span>
						</Tooltip>
						<Tooltip title={t("processList.collapseAll")}>
							<span>
								<IconButton
									size="small"
									aria-label={t("processList.collapseAll")}
									disabled={expanded.length === 0}
									data-testid={processManagerTestIds.collapseAllButton}
									onClick={() => setExpanded([])}
								>
									<UnfoldLessIcon fontSize="small" />
								</IconButton>
							</span>
						</Tooltip>
					</Box>
				</Box>
				{tree && (
					<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, px: 1, pb: 0.5 }}>
						<Typography variant="subtitle2" color="text.secondary" data-testid={processManagerTestIds.processListFormsHeading}>
							{t("tree.heading")}
						</Typography>
						<Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>{actions}</Box>
					</Box>
				)}
			</Box>
			<TemplateMenu anchor={templateAnchor} onClose={() => setTemplateAnchor(null)} onSelect={(template) => startNew(template.process_id)} />
			<Box data-testid={processManagerTestIds.processListScroll} sx={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
				<ProcessTreeView
					{...treeProps}
					compare
					tree={tree}
					onSelect={onSelect}
					roots={roots}
					expandedItems={expanded}
					onExpandedItemsChange={setExpanded}
					onSelectRoot={(id) => {
						if (id === newProcessValue) return;
						if (id === chosenId) setExpanded((current) => (current.includes(rootItemId(id)) ? current : [...current, rootItemId(id)]));
						else select(id);
					}}
				/>
			</Box>
		</Box>
	);
}
