import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { AppBarControls } from "../navigation/AppBarControls";
import { AppLogo } from "../navigation/AppLogo";
import { coreTestIds } from "../testIds";
import { useAuth } from "./useAuth";

/**
 * What a user sees without a login: the app bar with the logo and the
 * switches for language and color scheme, but without tabs and a logout
 * button, a short sentence, and the button that starts the login. It has no
 * address of its own; it takes the place of the application at whatever
 * address was opened.
 */
export function LoginPage() {
	const { t } = useTranslation("core");
	const { login } = useAuth();

	return (
		<Box data-testid={coreTestIds.loginPage} sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
			<AppBar position="static" data-testid={coreTestIds.appBar}>
				<Toolbar>
					<AppLogo />
					<Box sx={{ flexGrow: 1 }} />
					<AppBarControls />
				</Toolbar>
			</AppBar>
			<Box component="main" sx={{ flexGrow: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, p: 2 }}>
				<Typography>{t("auth.title")}</Typography>
				<Button variant="contained" onClick={() => void login()} data-testid={coreTestIds.loginButton}>
					{t("auth.login")}
				</Button>
			</Box>
		</Box>
	);
}
