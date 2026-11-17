import AddIcon from "@mui/icons-material/Add";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCurrentPatient } from "../../patient";
import { processName } from "../tree/processLabel";
import { TemplateMenu } from "./TemplateMenu";
import { processManagerTestIds } from "../testIds";
import type { Process } from "../types";
import { useProcessSelection } from "../tree/useProcessSelection";

/**
 * The card for a new process at the top of the list, set apart in the primary
 * color: the caption „Neuer Prozess“ and the template, which opens the menu of
 * the templates; choosing one only shows it in the card. The „+“ starts a new
 * process from the shown template (through `useProcessSelection`). Until the
 * user chooses, it shows the template of the chosen process; without one it
 * asks for a template and the „+“ is locked. Both are locked without a patient.
 */
export function NewProcessCard() {
	const { t } = useTranslation("process-manager");
	const { selection, startNew } = useProcessSelection();
	const patientFound = useCurrentPatient().status === "found";
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [picked, setPicked] = useState<Process>();
	// A saved process carries the id and the name of its template.
	const template = picked ?? (selection.status === "existing" ? selection.process : selection.status === "new" ? selection.template : undefined);

	return (
		<Box
			data-testid={processManagerTestIds.newProcessCard}
			sx={{ display: "flex", alignItems: "center", gap: 1, px: 1, py: 0.75, borderRadius: 1, bgcolor: "primary.main", color: "primary.contrastText" }}
		>
			<Box
				component="button"
				type="button"
				disabled={!patientFound}
				aria-haspopup="menu"
				aria-label={t("newProcess.choose")}
				data-testid={processManagerTestIds.newProcessTemplate}
				onClick={(event: React.MouseEvent<HTMLElement>) => setAnchor(event.currentTarget)}
				sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: 1, minWidth: 0, p: 0, border: 0, bgcolor: "transparent", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer", "&:disabled": { cursor: "default", opacity: 0.6 } }}
			>
				<Typography variant="overline" sx={{ lineHeight: 1.4, opacity: 0.85 }}>
					{t("newProcess.caption")}
				</Typography>
				<Box sx={{ display: "flex", alignItems: "center", maxWidth: "100%" }}>
					<Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
						{template ? processName(template, t) : t("newProcess.choose")}
					</Typography>
					<ArrowDropDownIcon sx={{ fontSize: 20, flexShrink: 0 }} />
				</Box>
			</Box>
			<Tooltip title={t("newProcess.add")}>
				<span>
					<IconButton
						size="small"
						color="inherit"
						aria-label={t("newProcess.add")}
						disabled={!patientFound || !template}
						data-testid={processManagerTestIds.newProcessAdd}
						onClick={() => template && startNew(template.process_id)}
						sx={{ "&.Mui-disabled": { color: "inherit", opacity: 0.5 } }}
					>
						<AddIcon />
					</IconButton>
				</span>
			</Tooltip>
			<TemplateMenu anchor={anchor} onClose={() => setAnchor(null)} onSelect={setPicked} />
		</Box>
	);
}
