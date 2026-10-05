import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";

/** The page of the tab `main`: fills the sub header and shows a text. */
export default function MainPage() {
	const { t } = useTranslation("layout-header");
	usePageHeader(
		<Typography variant="h5" component="h2" sx={{ p: 2 }}>
			{t("page.header")}
		</Typography>,
	);

	return (
		<Box sx={{ p: 2 }}>
			<Typography>{t("page.text")}</Typography>
		</Box>
	);
}
