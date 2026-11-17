import { Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EditorPanel } from "../editor/EditorPanel";
import { FieldSettings } from "./FieldSettings";
import { processBuilderTestIds } from "../testIds";
import { useFieldSelection } from "../selection/useFieldSelection";

/**
 * „Eigenschaften“, the right column: the settings of the chosen field of the
 * page (`useFieldSelection`), or a hint while no field is chosen. After a
 * field was removed the choice ends. An accordion: it starts open, opens again by
 * itself when a field is chosen, and closing it does not end the choice.
 */
export function PropertiesPanel() {
	const { t } = useTranslation("process-builder");
	const { selectedId, select } = useFieldSelection();
	const [expanded, setExpanded] = useState(true);
	// A new choice opens the panel (adjusted while rendering, as React advises for state that follows a change of a value).
	const [seen, setSeen] = useState(selectedId);
	if (seen !== selectedId) {
		setSeen(selectedId);
		if (selectedId !== undefined) setExpanded(true);
	}
	return (
		<EditorPanel
			title={t("panel.properties")}
			testId={processBuilderTestIds.propertiesPanel}
			minHeight={160}
			accordion={{ expanded, onToggle: () => setExpanded((current) => !current), testId: processBuilderTestIds.propertiesToggle }}
		>
			{selectedId === undefined ? (
				<Typography color="text.secondary" data-testid={processBuilderTestIds.noFieldSelectedNotice}>
					{t("fields.noneSelected")}
				</Typography>
			) : (
				<FieldSettings fieldId={selectedId} onRemoved={() => select(undefined)} />
			)}
		</EditorPanel>
	);
}
