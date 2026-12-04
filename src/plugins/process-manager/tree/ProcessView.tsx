import { Box, Paper, Typography } from "@mui/material";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useReportRequestError } from "../../../core";
import { LoadingState, useViewportMaxHeight } from "../../../shared";
import { useGetProcessTreeQuery } from "../api";
import type { TreeRef } from "./processTree";
import { resolveFormSelection } from "../form/formSelection";
import { EntryActionsProvider, useEntryActions } from "../entries/entryActions";
import { EntryActionsBar } from "../entries/EntryActionsBar";
import { FormEditor } from "../form/FormEditor";
import { formNodeKey, type FormNode, type ProcessTree } from "./processTree";
import { ProcessCardList } from "../templates/ProcessCardList";
import { TreeResizeHandle } from "./TreeResizeHandle";
import { useCopyEntry } from "../entries/useCopyEntry";
import { processManagerTestIds, type ProcessesNotice } from "../testIds";
import { useNodeForm } from "../form/useNodeForm";
import { useProvisionalEntries } from "../form/useProvisionalEntries";
import { useProcessSelection } from "./useProcessSelection";

/** A notice of the page in place of the tree or the form. */
export function Notice({ notice, children }: { notice: ProcessesNotice; children: ReactNode }) {
	return (
		<Box data-testid={processManagerTestIds.processesNotice(notice)} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
			{children}
		</Box>
	);
}

/** Reports the failed load of a part of the page as a banner, once per error. */
function useReportLoadError(error: unknown, action: string, message: string, userMessage: string) {
	const reportRequestError = useReportRequestError();
	useEffect(() => {
		if (error) void reportRequestError(error, { display: "banner", action, message, userMessage });
	}, [error, reportRequestError, action, message, userMessage]);
}

/**
 * A process on the page: its tree on the left, the form of the chosen node on
 * the right. The chosen node comes from `form` of the address; a click in the
 * tree goes there. `treeRef` names the tree: the saved process, or for a new
 * one its template.
 */
/** The tree sizes itself to its content, at least this wide in pixels and at most half of the page; the bar lets the user fix its width within the same limits. */
const minTreeWidth = 240;
const maxTreeShare = 0.5;

export function ProcessView({ treeRef, readOnly = false }: { treeRef: TreeRef; readOnly?: boolean }) {
	const { t } = useTranslation("process-manager");
	const { formKey, selectForm } = useProcessSelection();
	const tree = useGetProcessTreeQuery(treeRef);
	// Tree and form never grow past the window; a longer one scrolls in its paper, so the rest of the page stays where it is.
	const [attachTree, treeMaxHeight] = useViewportMaxHeight();
	const [attachForm, formMaxHeight] = useViewportMaxHeight();
	const [unsaved, setUnsaved] = useState(false);
	const [treeWidth, setTreeWidth] = useState<number | undefined>(undefined);
	const container = useRef<HTMLDivElement>(null);
	const treeBox = useRef<HTMLDivElement>(null);

	// The tree of the process with the entries the user started and has not saved yet.
	const entries = useProvisionalEntries(tree.isError ? undefined : tree.currentData);
	const data = entries.tree;
	const copyEntry = useCopyEntry(data, entries);
	const chosen = data ? resolveFormSelection(data, formKey) : undefined;
	const unsavedChosen = chosen?.status === "found" && (unsaved || chosen.node.provisional === true);
	const copy = (key: string) => void copyEntry(key);
	useReportLoadError(tree.isError ? tree.error : undefined, "load-process-tree", "loading the process tree failed", t("page.treeError"));

	const content = (
		<Box ref={container} sx={{ display: "flex", alignItems: "flex-start" }}>
			<Box ref={treeBox} sx={{ width: treeWidth ?? "max-content", minWidth: minTreeWidth, maxWidth: `${maxTreeShare * 100}%`, flexShrink: 0 }}>
				<Paper ref={attachTree} data-testid={processManagerTestIds.processListPanel} elevation={2} style={{ maxHeight: treeMaxHeight }} sx={{ display: "flex", flexDirection: "column", overflow: "hidden", p: 1 }}>
					<ProcessCardList
						tree={data}
						selectedKey={chosen?.status === "found" ? formNodeKey(chosen.node) : undefined}
						unsavedKey={unsavedChosen && chosen?.status === "found" ? formNodeKey(chosen.node) : undefined}
						onSelect={selectForm}
					/>
				</Paper>
			</Box>
			<TreeResizeHandle
				width={treeWidth}
				minWidth={minTreeWidth}
				getWidth={() => treeBox.current?.getBoundingClientRect().width ?? minTreeWidth}
				getMaxWidth={() => (container.current?.clientWidth ?? 0) * maxTreeShare}
				onChange={setTreeWidth}
				onReset={() => setTreeWidth(undefined)}
			/>
			<Paper ref={attachForm} data-testid={processManagerTestIds.formPanel} elevation={2} style={{ maxHeight: formMaxHeight }} sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflowY: "auto", p: 2 }}>
				{tree.isError ? (
					<LoadingState
						state="failed"
						onRetry={() => void tree.refetch()}
						testId={processManagerTestIds.processesNotice("treeError")}
						retryTestId={processManagerTestIds.retryTreeButton}
					/>
				) : !data || !chosen ? (
					<LoadingState state="loading" text={t("page.treeLoading")} testId={processManagerTestIds.processesNotice("treeLoading")} />
				) : chosen.status === "found" ? (
					<>
						<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, flexShrink: 0, pb: 1 }}>
							<Typography variant="subtitle1" noWrap data-testid={processManagerTestIds.formTitle} sx={{ fontWeight: 500 }}>
								{chosen.node.form_label}
							</Typography>
							<EntryActionsBar tree={data} node={chosen.node} onCopy={copy} readOnly={readOnly} />
						</Box>
						<NodeView key={formNodeKey(chosen.node)} tree={data} node={chosen.node} onDirtyChange={setUnsaved} readOnly={readOnly} />
					</>
				) : (
					<Notice notice={chosen.status === "unknown" ? "unknownForm" : "noForms"}>
						<Typography>{t(chosen.status === "unknown" ? "page.unknownForm" : "page.noForms")}</Typography>
					</Notice>
				)}
			</Paper>
		</Box>
	);
	return <EntryActionsProvider value={entries}>{content}</EntryActionsProvider>;
}

/** The form of one node: loaded, then edited and saved in the `FormEditor`. */
function NodeView({ tree, node, onDirtyChange, readOnly }: { tree: ProcessTree; node: FormNode; onDirtyChange(dirty: boolean): void; readOnly: boolean }) {
	const { t } = useTranslation("process-manager");
	// A copy of an entry starts with the values of the original instead of the template.
	const seed = useEntryActions()?.seedOf(formNodeKey(node));
	const state = useNodeForm(tree, node, seed);
	useReportLoadError(state.status === "error" ? state.error : undefined, "load-node-form", "loading the form of the node failed", t("page.formError"));
	if (state.status === "loading") return <LoadingState state="loading" text={t("page.formLoading")} testId={processManagerTestIds.processesNotice("formLoading")} />;
	if (state.status === "error") {
		return <LoadingState state="failed" onRetry={state.retry} testId={processManagerTestIds.processesNotice("formError")} retryTestId={processManagerTestIds.retryFormButton} />;
	}
	return <FormEditor tree={tree} node={node} initial={state.form} onDirtyChange={onDirtyChange} readOnly={readOnly} />;
}
