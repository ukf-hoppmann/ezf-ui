import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { skipToken } from "@reduxjs/toolkit/query";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { usePageHeader, useViewLink } from "../../../core";
import { useGetTemplateFormsQuery, useGetTemplatesQuery } from "../api";
import { linkWithTemplate } from "../overviewSelection";
import { OverviewFormChips } from "../OverviewFormChips";
import { OverviewFormsMenu } from "../OverviewFormsMenu";
import { OverviewTable } from "../OverviewTable";
import type { FormVisibilityProps } from "../overviewForms";
import { processName } from "../processLabel";
import { templateParameter } from "../processSelection";
import { TemplatePicker } from "../TemplatePicker";
import { processManagerTestIds, type OverviewNotice } from "../testIds";

/** The forms nobody hid: the starting point for every template. */
const noHiddenForms: ReadonlySet<string> = new Set();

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

	// The forms the user hid belong to the template they were hid in; another template starts with all forms shown.
	const [hiding, setHiding] = useState<{ templateId: string | undefined; ids: ReadonlySet<string> }>({ templateId, ids: noHiddenForms });
	const hiddenFormIds = hiding.templateId === templateId ? hiding.ids : noHiddenForms;
	const toggleForm = useCallback(
		(formId: string) => {
			const ids = new Set(hiddenFormIds);
			if (!ids.delete(formId)) ids.add(formId);
			setHiding({ templateId, ids });
		},
		[templateId, hiddenFormIds],
	);
	const showAllForms = useCallback(() => setHiding({ templateId, ids: noHiddenForms }), [templateId]);
	const formList = forms.currentData;
	const visibility = useMemo<FormVisibilityProps | undefined>(
		() => (template && formList ? { forms: formList.filter((form) => form.active !== false), hiddenFormIds, onToggle: toggleForm, onShowAll: showAllForms } : undefined),
		[template, formList, hiddenFormIds, toggleForm, showAllForms],
	);

	usePageHeader(
		useMemo(
			() => (
				<Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, p: 2 }}>
					<TemplatePicker
						label={template ? processName(template, t) : t("overview.chooseTemplate")}
						icon={null}
						endIcon={<ExpandMoreIcon />}
						onSelect={(chosen) => void navigate(linkWithTemplate(viewLink(), chosen.process_id))}
						sx={{ alignSelf: "flex-start" }}
					/>
					{visibility && (
						<>
							<Box>
								<Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 0.5 }}>
									{t("overview.forms.compareChips")}
								</Typography>
								<OverviewFormChips {...visibility} />
							</Box>
							<Box>
								<Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 0.5 }}>
									{t("overview.forms.compareMenu")}
								</Typography>
								<OverviewFormsMenu {...visibility} />
							</Box>
						</>
					)}
				</Box>
			),
			[template, visibility, t, navigate, viewLink],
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
		content = <OverviewTable key={template.process_id} templateId={template.process_id} forms={forms.currentData} hiddenFormIds={hiddenFormIds} />;
	}

	return (
		<Box data-testid={processManagerTestIds.overviewPage} sx={{ p: 2 }}>
			{content}
		</Box>
	);
}
