import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import AddIcon from "@mui/icons-material/Add";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import CheckIcon from "@mui/icons-material/Check";
import { Box, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCurrentPatient } from "../patient";
import { processLabel, processName } from "./processLabel";
import { formatProcessDate } from "./processes";
import { TemplateMenu } from "./TemplateMenu";
import { processManagerTestIds } from "./testIds";
import { useProcessSelection } from "./useProcessSelection";

/**
 * The block above the tree that says which process it is: the small caption
 * „Prozess“, the name in bold, and the date below it, set apart by a tinted
 * background and a line under it. A click on the name opens the menu of the
 * processes of the patient (choosing goes through `useProcessSelection`), the
 * „+“ opens the menu of the templates for a new process. Both are locked
 * without a patient.
 */
export function ProcessRootBlock() {
	const { t } = useTranslation("process-manager");
	const { selection, processes = [], select, startNew } = useProcessSelection();
	const patientFound = useCurrentPatient().status === "found";
	const [processAnchor, setProcessAnchor] = useState<HTMLElement | null>(null);
	const [templateAnchor, setTemplateAnchor] = useState<HTMLElement | null>(null);
	const chosen = selection.status === "existing" ? selection.process.process_value_id : undefined;
	const [name, date] =
		selection.status === "existing"
			? [processName(selection.process, t), formatProcessDate(selection.process.created_at)]
			: selection.status === "new"
				? [t("processSelect.newProcess", { name: processName(selection.template, t) }), undefined]
				: [processes.length === 0 ? t("processRoot.none") : t("processRoot.choose"), undefined];
	const canChoose = patientFound && processes.length > 0;

	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, px: 1, py: 0.75, borderRadius: 1, borderBottom: 1, borderColor: "divider", bgcolor: "action.hover" }}>
			<Box
				component="button"
				type="button"
				disabled={!canChoose}
				aria-haspopup="menu"
				aria-label={t("processRoot.choose")}
				data-testid={processManagerTestIds.processRoot}
				onClick={(event: React.MouseEvent<HTMLElement>) => {
					event.stopPropagation();
					setProcessAnchor(event.currentTarget);
				}}
				sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: 1, minWidth: 0, p: 0, border: 0, bgcolor: "transparent", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer", "&:disabled": { cursor: "default" } }}
			>
				<Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.4 }}>
					{t("processRoot.caption")}
				</Typography>
				<Box sx={{ display: "flex", alignItems: "center", maxWidth: "100%" }}>
					<AccountTreeOutlinedIcon sx={{ fontSize: 18, mr: 0.75, color: "primary.main", flexShrink: 0 }} />
					<Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
						{name}
					</Typography>
					{canChoose && <ArrowDropDownIcon sx={{ fontSize: 20, flexShrink: 0 }} />}
				</Box>
				{date && (
					<Typography variant="caption" color="text.secondary" sx={{ pl: 3 }}>
						{date}
					</Typography>
				)}
			</Box>
			<IconButton
				size="small"
				aria-label={t("processRoot.add")}
				title={t("processRoot.add")}
				disabled={!patientFound}
				data-testid={processManagerTestIds.processRootAdd}
				sx={{ flexShrink: 0 }}
				onClick={(event) => {
					event.stopPropagation();
					setTemplateAnchor(event.currentTarget);
				}}
			>
				<AddIcon sx={{ fontSize: 18 }} />
			</IconButton>
			<Menu anchorEl={processAnchor} open={processAnchor !== null} onClose={() => setProcessAnchor(null)}>
				{processes.map((process) => {
					const id = process.process_value_id!;
					return (
						<MenuItem
							key={id}
							selected={id === chosen}
							data-testid={processManagerTestIds.processRootOption(id)}
							onClick={() => {
								setProcessAnchor(null);
								if (id !== chosen) select(id);
							}}
						>
							<ListItemText>{processLabel(process, t)}</ListItemText>
							{id === chosen && (
								<ListItemIcon sx={{ minWidth: 0, ml: 2 }}>
									<CheckIcon fontSize="small" />
								</ListItemIcon>
							)}
						</MenuItem>
					);
				})}
			</Menu>
			<TemplateMenu anchor={templateAnchor} onClose={() => setTemplateAnchor(null)} onSelect={(template) => startNew(template.process_id)} />
		</Box>
	);
}
