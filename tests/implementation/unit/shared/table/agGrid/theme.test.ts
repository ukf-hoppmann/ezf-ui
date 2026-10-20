import { createTheme } from "@mui/material/styles";
import { describe, expect, it } from "vitest";
import { agGridThemeParams } from "../../../../../../src/shared/table/agGrid/useAgGridTheme";

const light = createTheme({ palette: { mode: "light", primary: { main: "#004b96" } } });
const dark = createTheme({ palette: { mode: "dark", primary: { main: "#28b4e6" } } });

describe("agGridThemeParams", () => {
	it("takes the colors from the MUI theme", () => {
		const params = agGridThemeParams(light);
		expect(params.accentColor).toBe("#004b96");
		expect(params.backgroundColor).toBe(light.palette.background.paper);
		expect(params.foregroundColor).toBe(light.palette.text.primary);
		expect(params.borderColor).toBe(light.palette.divider);
		expect(params.buttonBackgroundColor).toBe("#004b96");
		expect(params.buttonTextColor).toBe(light.palette.primary.contrastText);
	});

	it("follows the color scheme of the theme", () => {
		expect(agGridThemeParams(light).browserColorScheme).toBe("light");
		const params = agGridThemeParams(dark);
		expect(params.browserColorScheme).toBe("dark");
		expect(params.accentColor).toBe("#28b4e6");
		expect(params.backgroundColor).toBe(dark.palette.background.paper);
		expect(params.backgroundColor).not.toBe(agGridThemeParams(light).backgroundColor);
	});
});
