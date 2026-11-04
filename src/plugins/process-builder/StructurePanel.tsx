import { useTranslation } from "react-i18next";
import { EditorPanel } from "./EditorPanel";
import { FormTree } from "./FormTree";
import { processBuilderTestIds } from "./testIds";

/** „Aufbau“, the left column: the tree of the forms. New forms come from „Hinzufügen“ (`AddPanel`). */
export function StructurePanel() {
	const { t } = useTranslation("process-builder");
	return (
		<EditorPanel title={t("panel.structure")} testId={processBuilderTestIds.structurePanel}>
			<FormTree />
		</EditorPanel>
	);
}
