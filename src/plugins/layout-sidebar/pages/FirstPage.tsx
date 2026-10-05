import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

/** The page of the entry `first`: shows a text and does not fill a sub header. */
export default function FirstPage() {
	const { t } = useTranslation("layout-sidebar");

	return (
		<Box sx={{ p: 2 }}>
			<Typography>{t("first.text")}</Typography>
		</Box>
	);
}
