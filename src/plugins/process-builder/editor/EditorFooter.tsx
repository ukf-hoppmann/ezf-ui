import DataObjectIcon from "@mui/icons-material/DataObject";
import { Box, Button, Paper, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useTranslation } from "react-i18next";
import { HintTooltip } from "./HintTooltip";
import { processBuilderTestIds } from "../testIds";
import type { EditorMode } from "../preview/usePreviewMode";

/**
 * The foot of the left column, which stays at its lower edge while the rest of
 * the column scrolls: the switch between editing and preview and „Speichern“.
 * „Speichern“ is active only while there are unsaved changes (and no save is
 * running); that replaces a separate hint. „JSON“ under it is always active and
 * opens the template as it is saved. It holds no logic of the draft.
 */
export function EditorFooter({ mode, onModeChange, dirty, saving, onSave, onShowJson }: { mode: EditorMode; onModeChange(mode: EditorMode): void; dirty: boolean; saving: boolean; onSave(): void; onShowJson(): void }) {
	const { t } = useTranslation("process-builder");
	return (
		<Paper data-testid={processBuilderTestIds.editorFooter} sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1, flexShrink: 0 }}>
			<ToggleButtonGroup exclusive fullWidth size="small" value={mode} onChange={(_, next: EditorMode | null) => next && onModeChange(next)} aria-label={t("toolbar.mode.label")} data-testid={processBuilderTestIds.modeToggle}>
				<ToggleButton value="edit" title={t("hint.edit")} data-testid={processBuilderTestIds.modeButton("edit")}>
					{t("toolbar.mode.edit")}
				</ToggleButton>
				<ToggleButton value="preview" title={t("hint.preview")} data-testid={processBuilderTestIds.modeButton("preview")}>
					{t("toolbar.mode.preview")}
				</ToggleButton>
			</ToggleButtonGroup>
			<HintTooltip title={t("hint.save")}>
				<Box component="span" sx={{ display: "block" }}>
					<Button fullWidth variant="contained" onClick={onSave} disabled={!dirty || saving} data-testid={processBuilderTestIds.saveButton}>
						{t("toolbar.save")}
					</Button>
				</Box>
			</HintTooltip>
			<HintTooltip title={t("hint.json")}>
				<Box component="span" sx={{ display: "block" }}>
					<Button fullWidth variant="outlined" size="small" startIcon={<DataObjectIcon />} onClick={onShowJson} data-testid={processBuilderTestIds.jsonButton}>
						{t("toolbar.json")}
					</Button>
				</Box>
			</HintTooltip>
		</Paper>
	);
}
