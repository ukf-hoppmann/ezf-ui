import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { molecularDataTestIds } from "../testIds";

/**
 * The page of the entry `filter`: the title in the header, below a
 * placeholder. The loading area follows with TASK-129, the filter form with
 * STORY-025.
 */
export default function FilterPage() {
	const { t } = useTranslation("molecular-data");
	usePageHeader(
		<Box sx={{ p: 2 }}>
			<Typography variant="h6" component="h1">
				{t("entry.filter")}
			</Typography>
		</Box>,
	);

	return (
		<Box data-testid={molecularDataTestIds.filterPage} sx={{ p: 2 }}>
			<Typography color="text.secondary">{t("filter.placeholder")}</Typography>
		</Box>
	);
}
