import { Chip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { molecularDataTestIds } from "../testIds";
import { paperStatusKind, statusColors } from "./paperStatusKind";
import type { PatientPaperModel } from "./patientPapers";

/** The label of the status: the text carries the meaning, the colour is only added. */
export function PaperStatus({ paper, loading }: { paper: PatientPaperModel; loading: boolean }) {
	const { t } = useTranslation("molecular-data");
	const kind = paperStatusKind(paper, loading);
	const color = statusColors[kind];
	return (
		<Chip
			size="small"
			variant="outlined"
			label={t(`papers.status.${kind}`)}
			color={color === "grey" ? "default" : color}
			data-testid={molecularDataTestIds.paperStatus(paper.patientId)}
		/>
	);
}
