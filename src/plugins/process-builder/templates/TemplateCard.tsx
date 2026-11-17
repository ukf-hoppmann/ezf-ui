import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import NoteAddOutlinedIcon from "@mui/icons-material/NoteAddOutlined";
import { Box, ButtonBase, IconButton, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TemplatePicker } from "../../process-manager";
import { EditableTitle } from "../editor/EditableTitle";
import { HintTooltip } from "../editor/HintTooltip";
import type { ProblemReason } from "../model/validate";
import { useProcessBuilderSettings } from "../properties/settings";
import { processBuilderTestIds } from "../testIds";

/** The height of two lines of the name (`body2`, line height 1.43); the card keeps it, so that nothing jumps. */
const nameHeight = "calc(2 * 1.43em)";

/** What the card shows of the name; missing while no template is opened (loading, error, unknown template, none yet): then it holds only „Neu“ and „Öffnen“. */
export interface TemplateCardName {
	value: string;
	onChange(value: string): void;
	problem?: ProblemReason;
}

/**
 * The card of the template at the top of the left column, in the style of the
 * card of a process in the detail view: icon, the name in bold (up to two
 * lines, then „…“ with the full name on hover), and at the right „Neu“ and
 * „Öffnen“ as icons with a hover text. A click on the name turns it into an
 * input over the width of the card (the icons are gone meanwhile). It holds no
 * logic of the draft; the page hands in what it shows and does.
 */
export function TemplateCard({ name, onNew, onOpen }: { name?: TemplateCardName; onNew(): void; onOpen(templateId: string): void }) {
	const { t } = useTranslation("process-builder");
	const { nameSeparator } = useProcessBuilderSettings();
	const [editing, setEditing] = useState(false);
	const [cut, setCut] = useState(false);
	const problem = name?.problem;
	const problemText = problem ? t(`problem.${problem}`, { separator: nameSeparator }) : undefined;
	const empty = name !== undefined && name.value.trim() === "";

	return (
		<Box>
			<Box
				data-testid={processBuilderTestIds.templateCard}
				sx={(theme) => ({
					display: "flex",
					alignItems: "flex-start",
					gap: 1,
					px: 1,
					py: 0.75,
					borderRadius: 1,
					border: 1,
					borderColor: problem ? "error.main" : alpha(theme.palette.text.primary, 0.3),
					bgcolor: alpha(theme.palette.text.primary, 0.14),
				})}
			>
				{!editing && <AccountTreeOutlinedIcon sx={{ fontSize: 18, flexShrink: 0, mt: "3px", color: "text.primary" }} />}
				<Box sx={{ flex: 1, minWidth: 0 }}>
					{name && editing ? (
						<EditableTitle label={t("name.label")} value={name.value} onChange={name.onChange} problem={problem} testId={processBuilderTestIds.nameField} autoFocus onFinish={() => setEditing(false)} />
					) : name ? (
						<Tooltip title={cut ? name.value : ""} placement="bottom-start" enterDelay={700} disableInteractive>
							<ButtonBase
								onClick={() => setEditing(true)}
								onMouseEnter={(event) => setCut(event.currentTarget.scrollHeight > event.currentTarget.clientHeight)}
								aria-label={`${t("name.label")}: ${name.value}`}
								data-testid={processBuilderTestIds.nameButton}
								data-problem={String(problem !== undefined)}
								sx={{ display: "block", width: "100%", height: nameHeight, textAlign: "left", font: "inherit", overflow: "hidden" }}
							>
								<Typography
									variant="body2"
									sx={{
										fontWeight: 700,
										color: problem ? "error.main" : empty ? "text.secondary" : "text.primary",
										fontStyle: empty ? "italic" : undefined,
										display: "-webkit-box",
										WebkitBoxOrient: "vertical",
										WebkitLineClamp: 2,
										overflow: "hidden",
										overflowWrap: "anywhere",
									}}
								>
									{empty ? t("name.label") : name.value}
								</Typography>
							</ButtonBase>
						</Tooltip>
					) : (
						<Box sx={{ height: nameHeight }} />
					)}
				</Box>
				{!editing && (
					<Box sx={{ display: "flex", flexShrink: 0, mt: "-2px" }}>
						<HintTooltip title={t("hint.new")}>
							<IconButton size="small" aria-label={t("toolbar.new")} onClick={onNew} data-testid={processBuilderTestIds.newButton}>
								<NoteAddOutlinedIcon fontSize="small" />
							</IconButton>
						</HintTooltip>
						<HintTooltip title={t("hint.open")}>
							<Box component="span" sx={{ display: "inline-flex" }}>
								<TemplatePicker
									label={<FolderOpenOutlinedIcon fontSize="small" />}
									icon={null}
									variant="text"
									aria-label={t("toolbar.open")}
									buttonTestId={processBuilderTestIds.openButton}
									onSelect={(template) => onOpen(template.process_id)}
									sx={{ minWidth: 0, p: 0.5, color: "action.active", borderRadius: "50%" }}
								/>
							</Box>
						</HintTooltip>
					</Box>
				)}
			</Box>
			{problemText && (
				<Typography variant="caption" color="error" sx={{ display: "block", px: 1, pt: 0.5 }}>
					{problemText}
				</Typography>
			)}
		</Box>
	);
}
