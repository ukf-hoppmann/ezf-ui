import CheckIcon from "@mui/icons-material/Check";
import { Chip, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { processManagerTestIds } from "../testIds";

export interface OverviewInactiveToggleProps {
	show: boolean;
	onChange(show: boolean): void;
}

/**
 * The switch „Inaktive anzeigen“ in the header of the overview, a chip like
 * those of the forms: filled with a check while the inactive processes are
 * shown, outlined while they are left out.
 */
export function OverviewInactiveToggle({ show, onChange }: OverviewInactiveToggleProps) {
	const { t } = useTranslation("process-manager");
	return (
		<Tooltip title={t(show ? "overview.inactive.hide" : "overview.inactive.show")}>
			<Chip
				label={t("overview.inactive.label")}
				size="small"
				color={show ? "primary" : "default"}
				variant={show ? "filled" : "outlined"}
				icon={show ? <CheckIcon /> : undefined}
				clickable
				onClick={() => onChange(!show)}
				aria-pressed={show}
				data-testid={processManagerTestIds.overviewInactiveToggle}
			/>
		</Tooltip>
	);
}
