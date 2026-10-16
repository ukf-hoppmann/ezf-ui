import CloseIcon from "@mui/icons-material/Close";
import { Alert, AlertTitle, Box, IconButton } from "@mui/material";
import { useTranslation } from "react-i18next";
import { translateText } from "../modals/text";
import { coreTestIds } from "../testIds";
import type { VisibleBanner } from "./types";

interface BannerViewProps {
	banner: VisibleBanner;
}

/** One banner: a band with the severity color, optional title, the message, and the X. */
export function BannerView({ banner: { request, handle } }: BannerViewProps) {
	const { t } = useTranslation("core");
	const severity = request.severity ?? "info";

	return (
		<Alert
			severity={severity}
			data-testid={coreTestIds.banner}
			data-severity={severity}
			sx={{ borderRadius: 0 }}
			action={
				request.dismissible === false ? undefined : (
					<IconButton size="small" color="inherit" aria-label={t("banners.close")} onClick={handle.close} data-testid={coreTestIds.bannerClose}>
						<CloseIcon fontSize="small" />
					</IconButton>
				)
			}
		>
			{request.title !== undefined && <AlertTitle data-testid={coreTestIds.bannerTitle}>{translateText(t, request.title)}</AlertTitle>}
			<Box data-testid={coreTestIds.bannerMessage} sx={{ whiteSpace: "pre-line" }}>
				{translateText(t, request.message)}
			</Box>
		</Alert>
	);
}
