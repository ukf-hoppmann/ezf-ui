import { createTheme } from "@mui/material/styles";

/** MUI default theme with a light and a dark colour scheme. */
export const theme = createTheme({
	colorSchemes: {
		light: true,
		dark: true,
	},
});
