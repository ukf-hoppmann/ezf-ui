import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { EditorPanel } from "./EditorPanel";
import { FieldSettings } from "./FieldSettings";
import { processBuilderTestIds } from "./testIds";
import { useFieldSelection } from "./useFieldSelection";

/**
 * „Eigenschaften“, the right column: the settings of the chosen field of the
 * page (`useFieldSelection`), or a hint while no field is chosen. After a
 * field was removed the choice ends.
 */
export function PropertiesPanel() {
	const { t } = useTranslation("process-builder");
	const { selectedId, select } = useFieldSelection();
	return (
		<EditorPanel title={t("panel.properties")} testId={processBuilderTestIds.propertiesPanel}>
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
