import { Box } from "@mui/material";
import { LanguageSelect } from "./LanguageSelect";

/** The switches for the interface in an app bar, in one row; shared by the app frame and the login page. */
export function AppBarControls() {
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, mr: 1 }}>
			<LanguageSelect />
		</Box>
	);
}
