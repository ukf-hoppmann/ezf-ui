import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { Button, Paper, Stack } from "@mui/material";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TemplatePicker } from "../process-manager";
import { HintTooltip } from "./HintTooltip";
import { processBuilderTestIds } from "./testIds";

/**
 * The slim bar over all columns of the editor: the title of the template (a
 * slot), „Neu“ and „Öffnen ▾“, and on the right the actions (a slot). It
 * holds no logic of the draft, so it can move without new logic.
 */
export function TemplateHeader({
	title,
	actions,
	onNew,
	onOpen,
}: {
	title?: ReactNode;
	actions?: ReactNode;
	onNew(): void;
	onOpen(templateId: string): void;
}) {
	const { t } = useTranslation("process-builder");
	return (
		<Paper
			variant="outlined"
			sx={{ p: 1, mb: 2 }}
			data-testid={processBuilderTestIds.header}
		>
			<Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
				{title && (
					<Stack sx={{ minWidth: 200, maxWidth: 420, flexShrink: 1 }}>
						{title}
					</Stack>
				)}
				<HintTooltip title={t("hint.new")}>
					<Button
						variant="outlined"
						size="small"
						onClick={onNew}
						data-testid={processBuilderTestIds.newButton}
					>
						{t("toolbar.new")}
					</Button>
				</HintTooltip>
				<TemplatePicker
					label={t("toolbar.open")}
					icon={null}
					endIcon={<ArrowDropDownIcon />}
					buttonTestId={processBuilderTestIds.openButton}
					onSelect={(template) => onOpen(template.process_id)}
					sx={{ py: 0.5 }}
				/>
				<Stack
					direction="row"
					spacing={1}
					sx={{ alignItems: "center", ml: "auto !important" }}
				>
					{actions}
				</Stack>
			</Stack>
		</Paper>
	);
}
