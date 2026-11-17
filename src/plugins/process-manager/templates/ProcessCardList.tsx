import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import CheckIcon from "@mui/icons-material/Check";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { Box, Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Fragment, useMemo, useState, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { NewProcessCard } from "./NewProcessCard";
import { processName } from "../tree/processLabel";
import { arrangeProcesses, formatProcessDate, type ProcessSort } from "../tree/processes";
import { newProcessValue } from "../tree/processSelection";
import { useProcessSort } from "../tree/processSort";
import { ProcessTreeView } from "../tree/ProcessTreeView";
import { processManagerTestIds, type ProcessSortOption } from "../testIds";
import { useProcessSelection } from "../tree/useProcessSelection";

/** The skeleton and the chosen node as for `ProcessTreeView`; all of it is missing where no process is open (no process yet, an unknown one). */
type TreeProps = Partial<Pick<ComponentProps<typeof ProcessTreeView>, "tree" | "selectedKey" | "unsavedKey" | "onSelect">>;

/** The card of one process: icon, name, and date. The chosen one is set apart by a darker grey and a frame, open or closed. */
function ProcessCard({ id, name, date, chosen, open, onClick }: { id: string; name: string; date?: string; chosen: boolean; open: boolean; onClick(): void }) {
	const Chevron = open ? ExpandLessIcon : ExpandMoreIcon;
	return (
		<Box
			component="button"
			type="button"
			aria-current={chosen ? "true" : undefined}
			aria-expanded={open}
			data-testid={processManagerTestIds.processCard(id)}
			onClick={onClick}
			sx={(theme) => {
				const grey = (opacity: number) => alpha(theme.palette.text.primary, opacity);
				return {
					display: "flex",
					alignItems: "center",
					gap: 1,
					width: "100%",
					flexShrink: 0,
					px: 1,
					py: 0.75,
					borderRadius: 1,
					border: 1,
					borderColor: chosen ? grey(0.3) : "transparent",
					bgcolor: chosen ? grey(0.14) : "action.hover",
					color: "text.primary",
					font: "inherit",
					textAlign: "left",
					cursor: "pointer",
					"&:hover": { bgcolor: chosen ? grey(0.18) : grey(0.08) },
				};
			}}
		>
			<AccountTreeOutlinedIcon sx={{ fontSize: 18, flexShrink: 0, color: chosen ? "text.primary" : "text.secondary" }} />
			<Box sx={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
				<Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
					{name}
				</Typography>
				{date && (
					<Typography variant="caption" color="text.secondary">
						{date}
					</Typography>
				)}
			</Box>
			<Chevron sx={{ fontSize: 20, flexShrink: 0, color: chosen ? "text.primary" : "text.secondary" }} />
		</Box>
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
	const [open, setOpen] = useState(true);
	const groups = useMemo(() => arrangeProcesses(processes ?? [], sort), [processes, sort]);

	const card = (id: string, name: string, date?: string) => {
		const chosen = id === chosenId;
		return (
			<Fragment key={id}>
				<ProcessCard id={id} name={name} date={date} chosen={chosen} open={chosen && open} onClick={() => (chosen ? setOpen((current) => !current) : select(id))} />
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
						{group.processes.map((process) => card(process.process_value_id!, processName(process, t), formatProcessDate(process.created_at)))}
					</Fragment>
				))}
			</Box>
		</Box>
	);
}
