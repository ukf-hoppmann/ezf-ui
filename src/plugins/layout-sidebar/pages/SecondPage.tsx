import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

/** The page of the entry `second`: shows a text and does not fill a sub header. */
export default function SecondPage() {
	const { t } = useTranslation("layout-sidebar");

	return (
		<Box sx={{ p: 2 }}>
			<Typography>{t("second.text")}</Typography>
		</Box>
	);
}
