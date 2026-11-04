import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { processBuilderTestIds } from "../testIds";

/** The page of the entry `editor`: the editor for process templates; it is filled by the following tasks of STORY-017. */
export default function EditorPage() {
	const { t } = useTranslation("process-builder");

	return (
		<Box data-testid={processBuilderTestIds.editorPage} sx={{ p: 2 }}>
			<Typography>{t("editor.placeholder")}</Typography>
		</Box>
	);
}
