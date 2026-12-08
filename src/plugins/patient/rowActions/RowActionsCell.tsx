import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Box, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import { useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { SlotAction } from "../../../core";
import { patientTestIds } from "../testIds";
import type { PatientRowAction } from "./rowActions";

/** The size of the icons in the row and in the menu. */
const iconSize = 18;

export interface RowActionsCellProps {
	piz: string;
	actions: readonly SlotAction<PatientRowAction>[];
	/** The address an action opens for this row. */
	linkTo(action: PatientRowAction): string;
	/** Opens an address through the router. */
	navigate(to: string): void;
}

/**
 * The content of the action column in one row: the actions with `inline` as
 * small icon links, the other actions as items of a menu behind three dots.
 * Both are `<a href>`: a plain click navigates through the router with the
 * address of this moment; modified clicks keep the link's own meaning.
 */
export function RowActionsCell({ piz, actions, linkTo, navigate }: RowActionsCellProps) {
	const { t } = useTranslation("patient");
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const inline = actions.filter(({ action }) => action.inline === true);
	const menu = actions.filter(({ action }) => action.inline !== true);
	const firstPrimary = actions.find(({ action }) => action.primary === true);

	const follow = (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		setAnchor(null);
		navigate(to);
	};
	const label = (ownerId: string, action: PatientRowAction & { title: string }) => t(action.title, { ns: ownerId });

	return (
		<Box sx={{ display: "flex", flexWrap: "nowrap", alignItems: "center", height: "100%" }}>
			{inline.map(({ ownerId, action }) => {
				const text = label(ownerId, action);
				const Icon = action.icon;
				const to = linkTo(action);
				return (
					<IconButton
						key={`${ownerId}.${action.name}`}
						component={Link}
						to={to}
						size="small"
						title={text}
						aria-label={text}
						sx={{ "& svg": { fontSize: iconSize } }}
						data-testid={patientTestIds.rowAction(ownerId, action.name, piz)}
						onClick={follow(to)}
					>
						<Icon />
					</IconButton>
				);
			})}
			{menu.length > 0 && (
				<>
					<IconButton
						size="small"
						title={t("patientTable.moreActions")}
						aria-label={t("patientTable.moreActions")}
						aria-haspopup="menu"
						aria-expanded={anchor !== null}
						sx={{ "& svg": { fontSize: iconSize } }}
						data-testid={patientTestIds.rowActionsMenu(piz)}
						onClick={(event) => setAnchor(event.currentTarget)}
					>
						<MoreVertIcon />
					</IconButton>
					<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)} slotProps={{ list: { dense: true } }}>
						{menu.map(({ ownerId, action }) => {
							const Icon = action.icon;
							const to = linkTo(action);
							return (
								<MenuItem key={`${ownerId}.${action.name}`} component={Link} to={to} onClick={follow(to)} data-testid={patientTestIds.rowAction(ownerId, action.name, piz)}>
									<ListItemIcon sx={{ "& svg": { fontSize: iconSize + 2 } }}>
										<Icon />
									</ListItemIcon>
									<ListItemText>{label(ownerId, action)}</ListItemText>
									{action === firstPrimary?.action && (
										<Box component="span" sx={{ ml: 3, typography: "caption", color: "text.secondary" }}>
											{t("patientTable.doubleClick")}
										</Box>
									)}
								</MenuItem>
							);
						})}
					</Menu>
				</>
			)}
		</Box>
	);
}
