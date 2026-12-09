import { Alert, Box } from "@mui/material";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { modals, useNavigateUnguarded, useReportRequestError, useUnsavedChanges } from "../../../core";
import { LoadingState } from "../../../shared";
import { useGetTemplateQuery } from "../api";
import { BuilderDnd } from "../dnd/BuilderDnd";
import { EditorColumns } from "../editor/EditorColumns";
import { EditorFooter } from "../editor/EditorFooter";
import { FieldSelectionProvider } from "../selection/FieldSelectionProvider";
import { useTemplateJsonDialog } from "../json-view/useTemplateJsonDialog";
import { newTemplate } from "../model/createTemplate";
import { processBuilderTestIds, type EditorNotice } from "../testIds";
import { TemplateCard } from "../templates/TemplateCard";
import { TemplateDraftProvider } from "../templates/TemplateDraftProvider";
import { usePreviewInputs } from "../preview/usePreviewInputs";
import { usePreviewMode } from "../preview/usePreviewMode";
import { useTemplateDraft } from "../templates/useTemplateDraft";
import { useTemplateSave } from "../templates/useTemplateSave";

function Notice({ kind, children }: { kind: EditorNotice; children: ReactNode }) {
	return (
		<Box data-testid={processBuilderTestIds.notice(kind)} sx={{ py: 2 }}>
			{children}
		</Box>
	);
}

/** The lowest height of the editor page: „Hinzufügen“ whole, the tree paper (`structureMinHeight`) and the foot fit in the left column; in a smaller window the page scrolls. */
const minimumHeight = 780;

/** View parameter of the template the page opens: its `process_id`, or `new`. */
const templateParameter = "processTemplate";

/** The editor of the opened template. */
function EditorBody({ isNew, onNew, onOpen, onSaved }: { isNew: boolean; onNew(): void; onOpen(templateId: string): void; onSaved(processId: string): void }) {
	const { t } = useTranslation("process-builder");
	const { template, dirty, actions, problems } = useTemplateDraft();
	const { mode, setMode } = usePreviewMode();
	const previewInputs = usePreviewInputs();
	const { reset: resetPreviewInputs } = previewInputs;
	const { save, saving } = useTemplateSave();
	const showJson = useTemplateJsonDialog(template);

	// The test inputs of the preview end when the user goes back to editing.
	useEffect(() => {
		if (mode === "edit") resetPreviewInputs();
	}, [mode, resetPreviewInputs]);

	useUnsavedChanges(dirty, { message: { key: "process-builder:discard.message" }, scope: "query" });

	const handleNew = async () => {
		// Already on a new template the address does not change, so the core cannot ask: ask here.
		if (isNew && dirty && !(await modals.confirm({ title: t("discard.title"), message: t("discard.message"), confirmText: t("discard.confirm") }))) return;
		onNew();
	};
	const handleSave = async () => {
		if ((await save()) === "saved" && isNew) onSaved(template.process_id);
	};

	return (
		// The page is as high as the content area leaves it; the columns scroll inside (a small window scrolls the content area instead).
		<Box data-testid={processBuilderTestIds.editorPage} sx={{ p: 2, flex: 1, minHeight: minimumHeight, boxSizing: "border-box", display: "flex", flexDirection: "column", overflowX: "auto" }}>
			<BuilderDnd>
				<FieldSelectionProvider>
					<EditorColumns
						mode={mode}
						previewInputs={previewInputs}
						card={
							<TemplateCard
								name={{
									value: template.process_name,
									onChange: actions.renameTemplate,
									problem: problems.find((problem) => problem.id === template.process_id)?.reason,
								}}
								onNew={handleNew}
								onOpen={onOpen}
							/>
						}
						footer={<EditorFooter mode={mode} onModeChange={setMode} dirty={dirty} saving={saving} onSave={handleSave} onShowJson={() => void showJson()} />}
					/>
				</FieldSelectionProvider>
			</BuilderDnd>
		</Box>
	);
}

/** What a session needs from the page that holds it. */
interface SessionProps {
	onNew(): void;
	onOpen(templateId: string): void;
	onSaved(processId: string): void;
}

/** A new template: the draft starts empty; it is made once per session. */
function NewSession(props: SessionProps) {
	const [initial] = useState(newTemplate);
	return (
		<TemplateDraftProvider initial={initial}>
			<EditorBody isNew {...props} />
		</TemplateDraftProvider>
	);
}

/** A saved template: loaded from the backend, then edited as a draft. Later loads (after a save) do not touch the draft. */
function LoadedSession({ id, ...props }: SessionProps & { id: string }) {
	const { t } = useTranslation("process-builder");
	const query = useGetTemplateQuery(id, { refetchOnMountOrArgChange: true });
	const loaded = query.currentData;
	const reportRequestError = useReportRequestError();
	const loadError = query.isError ? query.error : undefined;
	const errorText = t("notice.error");
	useEffect(() => {
		if (loadError) void reportRequestError(loadError, { display: "banner", action: "load-template", message: "loading the template failed", userMessage: errorText });
	}, [loadError, reportRequestError, errorText]);

	if (loaded) {
		return (
			<TemplateDraftProvider initial={loaded}>
				<EditorBody isNew={false} {...props} />
			</TemplateDraftProvider>
		);
	}

	let notice: ReactNode;
	if (query.isError) {
		notice = (
			<Box sx={{ py: 2 }}>
				<LoadingState
					state="failed"
					onRetry={() => void query.refetch()}
					testId={processBuilderTestIds.notice("error")}
					retryTestId={processBuilderTestIds.retryButton}
				/>
			</Box>
		);
	} else if (loaded === null) {
		notice = (
			<Notice kind="unknownTemplate">
				<Alert severity="warning">{t("notice.unknownTemplate")}</Alert>
			</Notice>
		);
	} else {
		notice = (
			<Box sx={{ py: 2 }}>
				<LoadingState state="loading" text={t("notice.loading")} testId={processBuilderTestIds.notice("loading")} />
			</Box>
		);
	}
	return (
		<Box data-testid={processBuilderTestIds.editorPage} sx={{ p: 2 }}>
			<Box sx={{ maxWidth: 300 }}>
				<TemplateCard onNew={props.onNew} onOpen={props.onOpen} />
			</Box>
			{notice}
		</Box>
	);
}

/**
 * The page of the entry `editor`: opens a template or starts a new one,
 * edits it, and saves it. The address names the template (`processTemplate=<id>`
 * or `processTemplate=new`); each template the page opens is a session of its own with
 * its own draft. Tree and fields follow in the next tasks of STORY-017.
 */
export default function EditorPage() {
	const [params, setParams] = useSearchParams();
	const navigateUnguarded = useNavigateUnguarded();
	const param = params.get(templateParameter) ?? undefined;

	// A session keeps its draft when its address changes from `new` to the saved id: the key stays the one of the new session.
	const [newRuns, setNewRuns] = useState(0);
	const [saved, setSaved] = useState<Record<string, string>>({});

	const choose = (value: string) =>
		setParams((previous) => {
			const next = new URLSearchParams(previous);
			next.set(templateParameter, value);
			next.delete("form");
			next.delete("mode");
			return next;
		});
	const startNew = () => (param === "new" ? setNewRuns((runs) => runs + 1) : choose("new"));
	const afterFirstSave = (processId: string) => {
		setSaved((current) => ({ ...current, [processId]: `new#${newRuns}` }));
		const next = new URLSearchParams(params);
		next.set(templateParameter, processId);
		navigateUnguarded({ search: `?${next.toString()}` }, { replace: true });
	};
	useEffect(() => {
		if (param !== undefined) return;
		setParams(
			(previous) => {
				const next = new URLSearchParams(previous);
				next.set(templateParameter, "new");
				return next;
			},
			{ replace: true },
		);
	}, [param, setParams]);
	const props: SessionProps = { onNew: startNew, onOpen: choose, onSaved: afterFirstSave };

	if (param === "new") return <NewSession key={`new#${newRuns}`} {...props} />;
	// No template in the address: start a new one at once (the address is replaced, so „back“ does not return here).
	if (param === undefined) return null;
	// After the first save the address names the saved id, but the session is still the new one.
	if (saved[param] !== undefined) return <NewSession key={saved[param]} {...props} />;
	return <LoadedSession key={param} id={param} {...props} />;
}
