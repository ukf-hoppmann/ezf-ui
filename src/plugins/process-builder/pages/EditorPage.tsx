import AddIcon from "@mui/icons-material/Add";
import { Alert, Box, Button, CircularProgress, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { modals, useNavigateUnguarded, useUnsavedChanges } from "../../../core";
import { TemplatePicker } from "../../process-manager";
import { useGetTemplateQuery } from "../api";
import { BuilderDnd } from "../dnd/BuilderDnd";
import { FormEditorPanel } from "../FormEditorPanel";
import { FormTree } from "../FormTree";
import { LabelTextField } from "../LabelTextField";
import { newForm, newTemplate } from "../model/createTemplate";
import { PreviewPanel } from "../PreviewPanel";
import { processBuilderTestIds, type EditorNotice } from "../testIds";
import { TemplateDraftProvider } from "../TemplateDraftProvider";
import { useFormSelection } from "../useFormSelection";
import { usePreviewInputs } from "../usePreviewInputs";
import { usePreviewMode, type EditorMode } from "../usePreviewMode";
import { useTemplateDraft } from "../useTemplateDraft";
import { useTemplateSave } from "../useTemplateSave";

function Notice({ kind, children }: { kind: EditorNotice; children: ReactNode }) {
	return (
		<Box data-testid={processBuilderTestIds.notice(kind)} sx={{ py: 2 }}>
			{children}
		</Box>
	);
}

function Toolbar({ onNew, onOpen, children }: { onNew(): void; onOpen(templateId: string): void; children?: ReactNode }) {
	const { t } = useTranslation("process-builder");
	return (
		<Stack direction="row" spacing={1} sx={{ mb: 2 }}>
			<Button variant="outlined" onClick={onNew} data-testid={processBuilderTestIds.newButton}>
				{t("toolbar.new")}
			</Button>
			<TemplatePicker label={t("toolbar.open")} icon={null} buttonTestId={processBuilderTestIds.openButton} onSelect={(template) => onOpen(template.process_id)} />
			{children}
		</Stack>
	);
}

/** The editor of the opened template. */
function EditorBody({ isNew, onNew, onOpen, onSaved }: { isNew: boolean; onNew(): void; onOpen(templateId: string): void; onSaved(processId: string): void }) {
	const { t } = useTranslation("process-builder");
	const { template, dirty, actions, problems } = useTemplateDraft();
	const { select } = useFormSelection();
	const { mode, setMode } = usePreviewMode();
	const previewInputs = usePreviewInputs();
	const { reset: resetPreviewInputs } = previewInputs;
	const { save, saving } = useTemplateSave();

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
	const handleAddForm = () => {
		const form = newForm();
		actions.addMainForm(form);
		select(form.form_id);
	};
	const handleSave = async () => {
		if ((await save()) === "saved" && isNew) onSaved(template.process_id);
	};

	return (
		<Box data-testid={processBuilderTestIds.editorPage} sx={{ p: 2 }}>
			<Toolbar onNew={handleNew} onOpen={onOpen}>
				<ToggleButtonGroup exclusive size="small" value={mode} onChange={(_, next: EditorMode | null) => next && setMode(next)} aria-label={t("toolbar.mode.label")} data-testid={processBuilderTestIds.modeToggle}>
					<ToggleButton value="edit" data-testid={processBuilderTestIds.modeButton("edit")}>
						{t("toolbar.mode.edit")}
					</ToggleButton>
					<ToggleButton value="preview" data-testid={processBuilderTestIds.modeButton("preview")}>
						{t("toolbar.mode.preview")}
					</ToggleButton>
				</ToggleButtonGroup>
				<Button variant="contained" onClick={handleSave} disabled={saving} data-testid={processBuilderTestIds.saveButton}>
					{t("toolbar.save")}
				</Button>
			</Toolbar>
			<Stack spacing={2}>
				<LabelTextField
					label={t("name.label")}
					value={template.process_name}
					onChange={actions.renameTemplate}
					problem={problems.find((problem) => problem.id === template.process_id)?.reason}
					testId={processBuilderTestIds.nameField}
				/>
				<BuilderDnd>
					<Box sx={{ display: "grid", gridTemplateColumns: "minmax(200px, 300px) 1fr", gap: 2 }}>
						<Stack spacing={1}>
							<Button variant="outlined" startIcon={<AddIcon />} onClick={handleAddForm} data-testid={processBuilderTestIds.addFormButton}>
								{t("form.add")}
							</Button>
							<FormTree />
						</Stack>
						{mode === "preview" ? <PreviewPanel inputs={previewInputs} /> : <FormEditorPanel />}
					</Box>
				</BuilderDnd>
			</Stack>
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
			<Notice kind="error">
				<Alert
					severity="error"
					action={
						<Button color="inherit" size="small" onClick={() => void query.refetch()} data-testid={processBuilderTestIds.retryButton}>
							{t("notice.retry")}
						</Button>
					}
				>
					{t("notice.error")}
				</Alert>
			</Notice>
		);
	} else if (loaded === null) {
		notice = (
			<Notice kind="unknownTemplate">
				<Alert severity="warning">{t("notice.unknownTemplate")}</Alert>
			</Notice>
		);
	} else {
		notice = (
			<Notice kind="loading">
				<Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
					<CircularProgress size={20} />
					<Typography>{t("notice.loading")}</Typography>
				</Stack>
			</Notice>
		);
	}
	return (
		<Box data-testid={processBuilderTestIds.editorPage} sx={{ p: 2 }}>
			<Toolbar onNew={props.onNew} onOpen={props.onOpen} />
			{notice}
		</Box>
	);
}

/**
 * The page of the entry `editor`: opens a template or starts a new one,
 * edits it, and saves it. The address names the template (`template=<id>` or
 * `template=new`); each template the page opens is a session of its own with
 * its own draft. Tree and fields follow in the next tasks of STORY-017.
 */
export default function EditorPage() {
	const { t } = useTranslation("process-builder");
	const [params, setParams] = useSearchParams();
	const navigateUnguarded = useNavigateUnguarded();
	const param = params.get("template") ?? undefined;

	// A session keeps its draft when its address changes from `new` to the saved id: the key stays the one of the new session.
	const [newRuns, setNewRuns] = useState(0);
	const [saved, setSaved] = useState<Record<string, string>>({});

	const choose = (value: string) =>
		setParams((previous) => {
			const next = new URLSearchParams(previous);
			next.set("template", value);
			next.delete("form");
			next.delete("mode");
			return next;
		});
	const startNew = () => (param === "new" ? setNewRuns((runs) => runs + 1) : choose("new"));
	const afterFirstSave = (processId: string) => {
		setSaved((current) => ({ ...current, [processId]: `new#${newRuns}` }));
		const next = new URLSearchParams(params);
		next.set("template", processId);
		navigateUnguarded({ search: `?${next.toString()}` }, { replace: true });
	};
	const props: SessionProps = { onNew: startNew, onOpen: choose, onSaved: afterFirstSave };

	if (param === "new") return <NewSession key={`new#${newRuns}`} {...props} />;
	if (param === undefined) {
		return (
			<Box data-testid={processBuilderTestIds.editorPage} sx={{ p: 2 }}>
				<Toolbar onNew={startNew} onOpen={choose} />
				<Notice kind="none">
					<Typography>{t("notice.none")}</Typography>
				</Notice>
			</Box>
		);
	}
	// After the first save the address names the saved id, but the session is still the new one.
	if (saved[param] !== undefined) return <NewSession key={saved[param]} {...props} />;
	return <LoadedSession key={param} id={param} {...props} />;
}
