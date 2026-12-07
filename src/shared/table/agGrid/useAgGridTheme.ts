import { useTheme, type Theme } from "@mui/material/styles";
import { themeMaterial } from "ag-grid-community";
import { useMemo } from "react";
import { cellHorizontalPadding } from "./columns";

/** The parameters of the grid theme, taken from the MUI theme. */
export function agGridThemeParams(theme: Theme) {
	const { palette } = theme;
	return {
		accentColor: palette.primary.main,
		backgroundColor: palette.background.paper,
		foregroundColor: palette.text.primary,
		borderColor: palette.divider,
		buttonBackgroundColor: palette.primary.main,
		buttonTextColor: palette.primary.contrastText,
		inputFocusBorder: { color: palette.primary.main },
		browserColorScheme: palette.mode,
		// Set explicitly (the default of the Material theme) so that `cellWidthFor` knows it.
		cellHorizontalPadding,
	};
}

/**
 * The grid theme in the colors of the current MUI theme. It changes with the
 * color scheme (light/dark); while the colors stay the same the same theme
 * object is returned, so the grid is not rebuilt.
 */
export function useAgGridTheme() {
	const theme = useTheme();
	const { accentColor, backgroundColor, foregroundColor, borderColor, buttonTextColor, browserColorScheme } = agGridThemeParams(theme);
	return useMemo(
		() => themeMaterial.withParams(agGridThemeParams(theme)),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- the theme object changes more often than its colors
		[accentColor, backgroundColor, foregroundColor, borderColor, buttonTextColor, browserColorScheme],
	);
}
