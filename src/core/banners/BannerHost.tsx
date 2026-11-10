import { Box, Grow } from "@mui/material";
import { useSyncExternalStore } from "react";
import type { UnhandledErrors } from "../errors/createUnhandledErrors";
import { unhandledErrors } from "../errors/unhandledErrors";
import { coreTestIds } from "../testIds";
import { banners as defaultBanners } from "./banners";
import { BannerView } from "./BannerView";
import type { Banners } from "./types";

interface BannerHostProps {
	/** Banner list to show; the standard `banners` object by default. */
	banners?: Banners;
	/** Where the error of a button is reported; the central handling of unhandled errors by default. */
	unhandled?: UnhandledErrors;
}

/**
 * Shows the banners one above the other at the bottom edge of the window, centered, the oldest on
 * top. They float over the page, so nothing moves when one comes or goes. It stands once in the
 * `RootLayout` and takes no room while there is no banner.
 */
export function BannerHost({ banners = defaultBanners, unhandled = unhandledErrors }: BannerHostProps) {
	const shown = useSyncExternalStore(banners.subscribe, banners.getSnapshot);

	if (shown.length === 0) return null;
	return (
		<Box
			data-testid={coreTestIds.bannerHost}
			sx={{
				position: "fixed",
				bottom: 24,
				left: "50%",
				transform: "translateX(-50%)",
				zIndex: (theme) => theme.zIndex.snackbar,
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: 1,
				maxWidth: "calc(100vw - 32px)",
				// The row does not catch clicks next to the banners; the banners themselves do.
				pointerEvents: "none",
			}}
		>
			{shown.map((banner) => (
				<Grow in appear key={banner.id}>
					<Box sx={{ pointerEvents: "auto", maxWidth: "100%" }}>
						<BannerView banner={banner} unhandled={unhandled} />
					</Box>
				</Grow>
			))}
		</Box>
	);
}
