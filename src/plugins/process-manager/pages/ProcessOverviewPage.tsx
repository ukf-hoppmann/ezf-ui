import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { usePageHeader, useViewLink } from "../../../core";
import { useGetTemplateFormsQuery, useGetTemplatesQuery } from "../api";
import { linkWithTemplate } from "../overviewSelection";
import { OverviewTable } from "../OverviewTable";
import { processName } from "../processLabel";
import { templateParameter } from "../processSelection";
import { TemplatePicker } from "../TemplatePicker";
import { processManagerTestIds, type OverviewNotice } from "../testIds";

function Notice({ notice, children }: { notice: OverviewNotice; children: ReactNode }) {
	return (
		<Box data-testid={processManagerTestIds.overviewNotice(notice)} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
			{children}
		</Box>
	);
}

/**
 * The page of the entry `process-overview`: in the header the template picker,
 * below the table of all patients that have the chosen process, with a column
 * for each field. The template is the view parameter `template`; without one
 * the page shows a hint. The columns come from the forms of the template, the
 * rows from the backend, page by page.
 */
export default function ProcessOverviewPage() {
	const { t } = useTranslation("process-manager");
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const viewLink = useViewLink();
	const templateId = searchParams.get(templateParameter) || undefined;

	const templates = useGetTemplatesQuery();
	const template = templateId === undefined ? undefined : templates.currentData?.find((candidate) => candidate.process_id === templateId);
	const forms = useGetTemplateFormsQuery(template ? template.process_id : skipToken);

	usePageHeader(
		useMemo(
			() => (
				<Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, p: 2 }}>
					<TemplatePicker label={template ? processName(template, t) : t("overview.chooseTemplate")} onSelect={(chosen) => void navigate(linkWithTemplate(viewLink(), chosen.process_id))} />
				</Box>
			),
			[template, t, navigate, viewLink],
		),
	);

	const failed = (notice: OverviewNotice, text: string, retry: () => void) => (
		<Notice notice={notice}>
			<Typography>{text}</Typography>
			<Button variant="outlined" onClick={retry} data-testid={processManagerTestIds.overviewRetryButton}>
				{t("page.retry")}
			</Button>
		</Notice>
	);
	const loading = (
		<Notice notice="loading">
			<CircularProgress size={20} aria-label={t("overview.loading")} />
			<Typography>{t("overview.loading")}</Typography>
		</Notice>
	);

	let content: ReactNode;
	if (templateId === undefined) {
		content = (
			<Notice notice="noTemplate">
				<Typography>{t("overview.noTemplate")}</Typography>
			</Notice>
		);
	} else if (templates.isError) {
		content = failed("templatesError", t("overview.templatesError"), () => void templates.refetch());
	} else if (!templates.currentData) {
		content = loading;
	} else if (!template) {
		content = (
			<Notice notice="unknownTemplate">
				<Typography>{t("overview.unknownTemplate")}</Typography>
			</Notice>
		);
	} else if (forms.isError) {
		content = failed("formsError", t("overview.formsError"), () => void forms.refetch());
	} else if (!forms.currentData) {
		content = loading;
	} else {
		content = <OverviewTable key={template.process_id} templateId={template.process_id} forms={forms.currentData} />;
	}

	return (
		<Box data-testid={processManagerTestIds.overviewPage} sx={{ p: 2 }}>
			{content}
		</Box>
	);
}
