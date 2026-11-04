import { Avatar, Divider, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { coreTestIds } from "../testIds";
import type { MenuEntry } from "./types";
import { useMenuInfo } from "./useMenuInfo";

interface AppMenuProps {
	entries: readonly MenuEntry[];
}

/** `pending` while the backend is asked, `undefined` when it gave no version. */
type BackendAnswer = string | undefined | "pending";

/**
 * The menu behind the logo at the start of the app bar: the entries it is given, then a line with
 * the versions of frontend and backend. The backend version is asked each time the menu opens (the
 * query keeps a version once it has one). Needs neither a router nor the login.
 */
export function AppMenu({ entries }: AppMenuProps) {
	const { t } = useTranslation("core");
	const { frontendVersion, backendVersion } = useMenuInfo();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [backend, setBackend] = useState<BackendAnswer>(undefined);

	const open = (element: HTMLElement) => {
		setAnchor(element);
		if (!backendVersion) return;
		setBackend("pending");
		void backendVersion.get().then(setBackend);
	};

	const choose = (entry: MenuEntry) => {
		setAnchor(null);
		entry.onSelect();
	};

	const unknown = t("menu.unknown");
	const versionText = t("menu.version", {
		frontend: frontendVersion ?? unknown,
		backend: backend === "pending" ? "…" : (backend ?? unknown),
	});

	return (
		<>
			<IconButton
				aria-label={t("menu.open")}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				onClick={(event) => open(event.currentTarget)}
				data-testid={coreTestIds.appMenuButton}
				sx={{ mr: 4, p: 0 }}
			>
				{/* White ground and ring: the ball's blue is close to the app bar's, so it needs to stand out. */}
				<Avatar
					src="/favicon/DNA_Ball_no_BG.png"
					alt={t("app.title")}
					sx={{ bgcolor: "common.white", border: "2px solid", borderColor: "common.white", boxSizing: "border-box" }}
				/>
			</IconButton>
			<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)} data-testid={coreTestIds.appMenu}>
				{entries.map((entry) => {
					const Icon = entry.icon;
					return (
						<MenuItem key={`${entry.owner}.${entry.name}`} onClick={() => choose(entry)} data-testid={coreTestIds.menuItem(entry.owner, entry.name)}>
							{Icon && (
								<ListItemIcon>
									<Icon />
								</ListItemIcon>
							)}
							<ListItemText>{t(entry.title, { ns: entry.owner })}</ListItemText>
						</MenuItem>
					);
				})}
				{entries.length > 0 && <Divider />}
				<MenuItem disabled data-testid={coreTestIds.menuVersion}>
					<ListItemText>{versionText}</ListItemText>
				</MenuItem>
			</Menu>
		</>
	);
}
