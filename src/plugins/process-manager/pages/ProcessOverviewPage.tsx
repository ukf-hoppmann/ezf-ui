import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Box, Typography } from "@mui/material";
import { skipToken } from "@reduxjs/toolkit/query";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { usePageHeader, useReportRequestError, useViewLink } from "../../../core";
import { LoadingState } from "../../../shared";
import { useGetTemplateFormsQuery, useGetTemplatesQuery } from "../api";
import { linkWithTemplate } from "../overview/overviewSelection";
import { OverviewFormChips } from "../overview/OverviewFormChips";
import { OverviewInactiveToggle } from "../overview/OverviewInactiveToggle";
import { OverviewTable } from "../overview/OverviewTable";
import type { FormVisibilityProps } from "../overview/overviewForms";
import { processName } from "../tree/processLabel";
import { processTemplateParameter, processValueParameter } from "../tree/processSelection";
import { TemplatePicker } from "../templates/TemplatePicker";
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
	const templateId = searchParams.get(processTemplateParameter) || undefined;
	const markedProcessValueId = searchParams.get(processValueParameter) || undefined;
	// Whether the inactive processes are listed is local to this view; it starts off and does not depend on the list of the processes.
	const [showInactive, setShowInactive] = useState(false);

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
	const formList = forms.currentData;
	const visibility = useMemo<FormVisibilityProps | undefined>(
		() => (template && formList ? { forms: formList.filter((form) => form.active !== false), hiddenFormIds, onToggle: toggleForm } : undefined),
		[template, formList, hiddenFormIds, toggleForm],
	);

	usePageHeader(
		useMemo(
			() => (
				<Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, p: 2 }}>
					<TemplatePicker
						label={template ? processName(template, t) : t("overview.chooseTemplate")}
						icon={null}
						endIcon={<ExpandMoreIcon />}
						onSelect={(chosen) => void navigate(linkWithTemplate(viewLink(), chosen.process_id))}
						sx={{ flexShrink: 0 }}
					/>
					{template && <OverviewInactiveToggle show={showInactive} onChange={setShowInactive} />}
					{visibility && <OverviewFormChips {...visibility} />}
				</Box>
			),
			[template, visibility, showInactive, t, navigate, viewLink],
		),
	);

	const reportRequestError = useReportRequestError();
	const templatesError = templateId !== undefined && templates.isError ? templates.error : undefined;
	const formsError = templateId !== undefined && !templatesError && template && forms.isError ? forms.error : undefined;
	const templatesErrorText = t("overview.templatesError");
	const formsErrorText = t("overview.formsError");
	useEffect(() => {
		if (templatesError) void reportRequestError(templatesError, { display: "banner", action: "load-templates", message: "loading the templates failed", userMessage: templatesErrorText });
	}, [templatesError, reportRequestError, templatesErrorText]);
	useEffect(() => {
		if (formsError) void reportRequestError(formsError, { display: "banner", action: "load-template-forms", message: "loading the forms of the template failed", userMessage: formsErrorText });
	}, [formsError, reportRequestError, formsErrorText]);

	const failed = (notice: OverviewNotice, retry: () => void) => (
		<LoadingState state="failed" onRetry={retry} testId={processManagerTestIds.overviewNotice(notice)} retryTestId={processManagerTestIds.overviewRetryButton} />
	);
	const loading = <LoadingState state="loading" text={t("overview.loading")} testId={processManagerTestIds.overviewNotice("loading")} />;

	let content: ReactNode;
	if (templateId === undefined) {
		content = (
			<Notice notice="noTemplate">
				<Typography>{t("overview.noTemplate")}</Typography>
			</Notice>
		);
	} else if (templates.isError) {
		content = failed("templatesError", () => void templates.refetch());
	} else if (!templates.currentData) {
		content = loading;
	} else if (!template) {
		content = (
			<Notice notice="unknownTemplate">
				<Typography>{t("overview.unknownTemplate")}</Typography>
			</Notice>
		);
	} else if (forms.isError) {
		content = failed("formsError", () => void forms.refetch());
	} else if (!forms.currentData) {
		content = loading;
	} else {
		content = <OverviewTable key={template.process_id} templateId={template.process_id} forms={forms.currentData} hiddenFormIds={hiddenFormIds} showInactive={showInactive} markedProcessValueId={markedProcessValueId} />;
	}

	return (
		<Box data-testid={processManagerTestIds.overviewPage} sx={{ flex: 1, minHeight: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", p: 2 }}>
			{content}
		</Box>
	);
}
