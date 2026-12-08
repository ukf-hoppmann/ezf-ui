import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import CheckIcon from "@mui/icons-material/Check";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RestoreFromTrashIcon from "@mui/icons-material/RestoreFromTrash";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { Box, Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Fragment, useMemo, useState, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { NewProcessCard } from "./NewProcessCard";
import { processName } from "../tree/processLabel";
import { arrangeProcesses, formatProcessDate, visibleProcesses, type ProcessSort } from "../tree/processes";
import { newProcessValue } from "../tree/processSelection";
import { useProcessSort } from "../tree/processSort";
import { useShowInactive } from "../tree/useShowInactive";
import { ProcessTreeView } from "../tree/ProcessTreeView";
import { processManagerTestIds, type ProcessSortOption } from "../testIds";
import { useProcessSelection } from "../tree/useProcessSelection";
import { useSetProcessActive } from "../tree/useSetProcessActive";

/** The skeleton and the chosen node as for `ProcessTreeView`; all of it is missing where no process is open (no process yet, an unknown one). */
type TreeProps = Partial<Pick<ComponentProps<typeof ProcessTreeView>, "tree" | "selectedKey" | "unsavedKey" | "onSelect">>;

/**
 * The card of one process: icon, name, and date. The chosen one is set apart by a
 * darker grey and a frame, open or closed. An inactive one is greyed out. Next
 * to the card button (not inside it, a button in a button is not allowed) stands
 * the button that inactivates the process, or restores it when it is inactive;
 * it takes no part in choosing the card.
 */
function ProcessCard({ id, name, date, chosen, open, active, onClick, onToggleActive }: { id: string; name: string; date?: string; chosen: boolean; open: boolean; active: boolean; onClick(): void; onToggleActive?(): void }) {
	const { t } = useTranslation("process-manager");
	const Chevron = open ? ExpandLessIcon : ExpandMoreIcon;
	const label = t(active ? "processList.inactivate" : "processList.restore");
	return (
		<Box
			sx={(theme) => {
				const grey = (opacity: number) => alpha(theme.palette.text.primary, opacity);
				return {
					display: "flex",
					alignItems: "center",
					flexShrink: 0,
					borderRadius: 1,
					border: 1,
					borderColor: chosen ? grey(0.3) : "transparent",
					bgcolor: chosen ? grey(0.14) : "action.hover",
					"&:hover": { bgcolor: chosen ? grey(0.18) : grey(0.08) },
				};
			}}
		>
			<Box
				component="button"
				type="button"
				aria-current={chosen ? "true" : undefined}
				aria-expanded={open}
				data-active={active}
				data-testid={processManagerTestIds.processCard(id)}
				onClick={onClick}
				sx={{
					display: "flex",
					alignItems: "center",
					gap: 1,
					flex: 1,
					minWidth: 0,
					px: 1,
					py: 0.75,
					border: 0,
					bgcolor: "transparent",
					color: active ? "text.primary" : "text.disabled",
					font: "inherit",
					textAlign: "left",
					cursor: "pointer",
				}}
			>
				<AccountTreeOutlinedIcon sx={{ fontSize: 18, flexShrink: 0, color: active && chosen ? "text.primary" : active ? "text.secondary" : "text.disabled" }} />
				<Box sx={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
					<Typography variant="body2" noWrap sx={{ fontWeight: 700, color: "inherit" }}>
						{name}
					</Typography>
					{date && (
						<Typography variant="caption" color={active ? "text.secondary" : "text.disabled"}>
							{date}
						</Typography>
					)}
				</Box>
				<Chevron sx={{ fontSize: 20, flexShrink: 0, color: active && chosen ? "text.primary" : active ? "text.secondary" : "text.disabled" }} />
			</Box>
			{onToggleActive && (
				<Tooltip title={label}>
					<IconButton size="small" aria-label={label} data-action={active ? "inactivate" : "restore"} data-testid={processManagerTestIds.processActiveButton(id)} onClick={onToggleActive} sx={{ mr: 0.5 }}>
						{active ? <DeleteOutlinedIcon fontSize="small" /> : <RestoreFromTrashIcon fontSize="small" />}
					</IconButton>
				</Tooltip>
			)}
		</Box>
	);
}

/** The button next to the sort button that shows or hides the inactive processes. */
function ShowInactiveToggle({ show, onChange }: { show: boolean; onChange(show: boolean): void }) {
	const { t } = useTranslation("process-manager");
	const label = t(show ? "processList.hideInactive" : "processList.showInactive");
	return (
		<Tooltip title={label}>
			<IconButton size="small" aria-label={label} aria-pressed={show} data-testid={processManagerTestIds.showInactiveToggle} onClick={() => onChange(!show)}>
				{show ? <VisibilityIcon fontSize="small" /> : <VisibilityOffIcon fontSize="small" />}
			</IconButton>
		</Tooltip>
	);
}

/** The button that orders the cards: by time or by template, the newest or the oldest first. */
function ProcessSortMenu({ sort, onChange }: { sort: ProcessSort; onChange(change: Partial<ProcessSort>): void }) {
	const { t } = useTranslation("process-manager");
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const option = (value: ProcessSortOption, label: string, checked: boolean, change: Partial<ProcessSort>) => (
		<MenuItem
			role="menuitemradio"
			aria-checked={checked}
			data-testid={processManagerTestIds.processSortOption(value)}
			onClick={() => {
				setAnchor(null);
				onChange(change);
			}}
		>
			<ListItemIcon>{checked && <CheckIcon fontSize="small" />}</ListItemIcon>
			<ListItemText>{label}</ListItemText>
		</MenuItem>
	);
	return (
		<>
			<Tooltip title={t("processList.sort")}>
				<IconButton size="small" aria-label={t("processList.sort")} aria-haspopup="menu" data-testid={processManagerTestIds.processSortButton} onClick={(event) => setAnchor(event.currentTarget)}>
					<SwapVertIcon fontSize="small" />
				</IconButton>
			</Tooltip>
			<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
				{option("time", t("processList.byTime"), sort.order === "time", { order: "time" })}
				{option("template", t("processList.byTemplate"), sort.order === "template", { order: "template" })}
				<Divider />
				{option("newest", t("processList.newest"), sort.direction === "newest", { direction: "newest" })}
				{option("oldest", t("processList.oldest"), sort.direction === "oldest", { direction: "oldest" })}
			</Menu>
		</>
	);
}

/**
 * The processes of the patient as cards, below the card for a new process. The
 * cards follow the order of `useProcessSort` (by time, or in a group per
 * template under its name); a new process that is not saved yet stands on top.
 * The forms of the chosen process hang below its card as `ProcessTreeView`. A
 * click on another card chooses it (through `useProcessSelection`), so that it
 * opens and the chosen one closes; a click on the chosen card only opens or
 * closes it, the process stays chosen and its form stays. It starts open, and
 * starts so again when another process is chosen. The head (new process and
 * the sort button, without labels) stands still; the cards and the tree scroll.
 * Whether the inactive processes are listed is local state of the page (on by
 * default, `useShowInactive`), not shared with any other view.
 */
export function ProcessCardList(props: TreeProps) {
	const { selection, processValueId } = useProcessSelection();
	const chosenId = selection.status === "existing" ? selection.process.process_value_id : selection.status === "new" ? newProcessValue : undefined;
	// `processValueId` of a new process changes with every new start, so a second new process starts open as well.
	return <CardList key={`${chosenId}:${processValueId}`} {...props} chosenId={chosenId} />;
}

function CardList({ tree, selectedKey, unsavedKey, onSelect, chosenId }: TreeProps & { chosenId: string | undefined }) {
	const { t } = useTranslation("process-manager");
	const { selection, processes, select } = useProcessSelection();
	const [sort, setSort] = useProcessSort();
	const [showInactive, setShowInactive] = useShowInactive();
	const setActive = useSetProcessActive();
	const [open, setOpen] = useState(true);
	const groups = useMemo(() => arrangeProcesses(visibleProcesses(processes ?? [], showInactive, chosenId), sort), [processes, showInactive, chosenId, sort]);

	const card = (id: string, name: string, date?: string, active?: boolean) => {
		const chosen = id === chosenId;
		// A new process that is not saved yet (no flag) cannot be inactivated.
		const toggle = active === undefined ? undefined : () => void setActive(id, !active);
		return (
			<Fragment key={id}>
				<ProcessCard id={id} name={name} date={date} chosen={chosen} open={chosen && open} active={active !== false} onClick={() => (chosen ? setOpen((current) => !current) : select(id))} onToggleActive={toggle} />
				{chosen && open && tree && onSelect && (
					<Box sx={{ pl: 1 }}>
						<ProcessTreeView tree={tree} selectedKey={selectedKey} unsavedKey={unsavedKey} onSelect={onSelect} />
					</Box>
				)}
			</Fragment>
		);
	};

	return (
		<Box sx={{ display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0 }}>
			<Box sx={{ flexShrink: 0, display: "flex", flexDirection: "column", pb: 0.5 }}>
				<NewProcessCard />
				<Box sx={{ display: "flex", justifyContent: "flex-end", pt: 0.5 }}>
					<ShowInactiveToggle show={showInactive} onChange={setShowInactive} />
					<ProcessSortMenu sort={sort} onChange={setSort} />
				</Box>
			</Box>
			<Box data-testid={processManagerTestIds.processListScroll} sx={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 1 }}>
				{selection.status === "new" && card(newProcessValue, t("processSelect.newProcess", { name: processName(selection.template, t) }))}
				{groups.map((group) => (
					<Fragment key={group.templateId ?? ""}>
						{group.templateId !== undefined && (
							<Typography variant="overline" color="text.secondary" data-testid={processManagerTestIds.processGroup(group.templateId)} sx={{ px: 1, lineHeight: 1.6 }}>
								{processName(group.processes[0], t)}
							</Typography>
						)}
						{group.processes.map((process) => card(process.process_value_id!, processName(process, t), formatProcessDate(process.created_at), process.active !== false))}
					</Fragment>
				))}
			</Box>
		</Box>
	);
}
