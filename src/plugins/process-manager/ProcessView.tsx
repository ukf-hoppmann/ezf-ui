import { Box, Button, CircularProgress, Paper, Typography } from "@mui/material";
import { useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useGetProcessTreeQuery } from "./api";
import type { TreeRef } from "./buildProcessTree";
import { resolveFormSelection } from "./formSelection";
import { EntryActionsProvider, useEntryActions } from "./entryActions";
import { EntryActionsBar } from "./EntryActionsBar";
import { FormEditor } from "./FormEditor";
import { formNodeKey, type FormNode, type ProcessTree } from "./processTree";
import { ProcessCardList } from "./ProcessCardList";
import { TreeResizeHandle } from "./TreeResizeHandle";
import { useCopyEntry } from "./useCopyEntry";
import { processManagerTestIds, type ProcessesNotice } from "./testIds";
import { useNodeForm } from "./useNodeForm";
import { useProvisionalEntries } from "./useProvisionalEntries";
import { useProcessSelection } from "./useProcessSelection";
import { useViewportMaxHeight } from "./useViewportMaxHeight";

/** A notice of the page in place of the tree or the form. */
export function Notice({ notice, children }: { notice: ProcessesNotice; children: ReactNode }) {
	return (
		<Box data-testid={processManagerTestIds.processesNotice(notice)} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
			{children}
		</Box>
	);
}

function Loading({ notice, text }: { notice: ProcessesNotice; text: string }) {
	return (
		<Notice notice={notice}>
			<CircularProgress size={20} aria-label={text} />
			<Typography>{text}</Typography>
		</Notice>
	);
}

function Failed({ notice, text, retry, testId }: { notice: ProcessesNotice; text: string; retry(): void; testId: string }) {
	const { t } = useTranslation("process-manager");
	return (
		<Notice notice={notice}>
			<Typography>{text}</Typography>
			<Button variant="outlined" onClick={retry} data-testid={testId}>
				{t("page.retry")}
			</Button>
		</Notice>
	);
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

export function ProcessView({ treeRef }: { treeRef: TreeRef }) {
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
					<Failed notice="treeError" text={t("page.treeError")} retry={() => void tree.refetch()} testId={processManagerTestIds.retryTreeButton} />
				) : !data || !chosen ? (
					<Loading notice="treeLoading" text={t("page.treeLoading")} />
				) : chosen.status === "found" ? (
					<>
						<Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, flexShrink: 0, pb: 1 }}>
							<Typography variant="subtitle1" noWrap data-testid={processManagerTestIds.formTitle} sx={{ fontWeight: 500 }}>
								{chosen.node.label}
							</Typography>
							<EntryActionsBar tree={data} node={chosen.node} onCopy={copy} />
						</Box>
						<NodeView key={formNodeKey(chosen.node)} tree={data} node={chosen.node} onDirtyChange={setUnsaved} />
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
function NodeView({ tree, node, onDirtyChange }: { tree: ProcessTree; node: FormNode; onDirtyChange(dirty: boolean): void }) {
	const { t } = useTranslation("process-manager");
	// A copy of an entry starts with the values of the original instead of the template.
	const seed = useEntryActions()?.seedOf(formNodeKey(node));
	const state = useNodeForm(tree, node, seed);
	if (state.status === "loading") return <Loading notice="formLoading" text={t("page.formLoading")} />;
	if (state.status === "error") return <Failed notice="formError" text={t("page.formError")} retry={state.retry} testId={processManagerTestIds.retryFormButton} />;
	return <FormEditor tree={tree} node={node} initial={state.form} onDirtyChange={onDirtyChange} />;
}
