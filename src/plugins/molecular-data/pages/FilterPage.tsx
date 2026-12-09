import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { PatientSelection } from "../selection/PatientSelection";
import { DebugLoadedDataBox } from "../state/DebugLoadedDataBox"; // TEST ONLY
import { LoadedStatePanel } from "../state/LoadedStatePanel";
import { useStateBanners } from "../state/useStateBanners";
import { molecularDataTestIds } from "../testIds";

/**
 * The page of the entry `filter`: the title in the header, below the loading
 * area (choose and load patients, the loaded state). The filter form follows
 * with STORY-025.
 */
export default function FilterPage() {
	const { t } = useTranslation("molecular-data");
	usePageHeader(
		<Box sx={{ p: 2 }}>
			<Typography variant="h6" component="h1">
				{t("entry.filter")}
			</Typography>
		</Box>,
	);
	useStateBanners();

	return (
		<Box data-testid={molecularDataTestIds.filterPage} sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
			<PatientSelection />
			<LoadedStatePanel />
			<DebugLoadedDataBox /> {/* TEST ONLY */}
		</Box>
	);
}
