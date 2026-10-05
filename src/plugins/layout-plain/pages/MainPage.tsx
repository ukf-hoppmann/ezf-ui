import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

/** The page of the tab `main`: shows a text and does not fill a sub header. */
export default function MainPage() {
	const { t } = useTranslation("layout-plain");

	return (
		<Box sx={{ p: 2 }}>
			<Typography>{t("page.text")}</Typography>
		</Box>
	);
}
