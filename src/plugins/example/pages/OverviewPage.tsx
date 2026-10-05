import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";

/** The page of the tab `overview`: fills the header of its main route and shows a text. */
export default function OverviewPage() {
	const { t } = useTranslation("example");
	usePageHeader(
		<Typography variant="h5" component="h2" sx={{ p: 2 }}>
			{t("overview.header")}
		</Typography>,
	);

	return (
		<Box sx={{ p: 2 }}>
			<Typography>{t("overview.text")}</Typography>
		</Box>
	);
}
