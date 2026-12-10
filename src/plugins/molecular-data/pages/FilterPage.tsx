import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePageHeader } from "../../../core";
import { PatientPapers } from "../selection/PatientPapers";
import { usePatientPapersView } from "../selection/usePatientPapersView";
import { DebugLoadedDataBox } from "../state/DebugLoadedDataBox"; // TEST ONLY
import { useStateBanners } from "../state/useStateBanners";
import { molecularDataTestIds } from "../testIds";

/**
 * The page of the entry `filter`: the title in the header, below the section
 * "Patients" (one paper per patient: choose analyses, add, remove, load). The filter form follows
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
	const papers = usePatientPapersView();

	return (
		<Box data-testid={molecularDataTestIds.filterPage} sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
			<PatientPapers {...papers} />
			<DebugLoadedDataBox /> {/* TEST ONLY */}
		</Box>
	);
}
