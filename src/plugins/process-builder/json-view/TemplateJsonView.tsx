import { Alert, Box, Chip, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TemplateRequest } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import type { CopyFeedback } from "./copyFeedback";
import { JsonCardsView } from "./JsonCardsView";
import { JsonSplitView } from "./JsonSplitView";
import { JsonTextView, type JsonTarget } from "./JsonTextView";
import type { JsonView } from "./model";

type Mode = "cards" | "split" | "json";
const modes: readonly Mode[] = ["cards", "split", "json"];

/** A view that stays where it was (scroll position, open cards) while another one is shown: hidden, not removed. */
function Pane({ active, children }: { active: boolean; children: ReactNode }) {
	return <Box sx={{ position: "absolute", inset: 0, visibility: active ? "visible" : "hidden", pointerEvents: active ? "auto" : "none" }}>{children}</Box>;
}

/**
 * The content of the JSON dialog: the counts, the switch between „Karten“ and
 * „Baum + JSON“, the note that it only displays, and the chosen view. It fills
 * the height of the dialog. The chosen view is kept only while the dialog is open.
 */
export function TemplateJsonView({ view, request, feedback }: { view: JsonView; request: TemplateRequest; feedback: CopyFeedback }): ReactNode {
	const { t } = useTranslation("process-builder");
	const [mode, setMode] = useState<Mode>("cards");
	// A view is built when it is first chosen and then kept, so that it is as it was left; „Baum + JSON“ is the costly one and often never chosen.
	const [visited, setVisited] = useState<ReadonlySet<Mode>>(new Set(["cards"]));
	const [target, setTarget] = useState<JsonTarget | undefined>();
	const choose = (next: Mode) => {
		setMode(next);
		setVisited((current) => (current.has(next) ? current : new Set(current).add(next)));
	};
	const showInJson = (anchor: string) => {
		setTarget((current) => ({ anchor, request: (current?.request ?? 0) + 1 }));
		choose("json");
	};
	const copied = useSyncExternalStore(feedback.subscribe, feedback.getSnapshot);
	return (
		<Box data-testid={ids.jsonView} sx={{ height: "100%", minHeight: 0, display: "flex", flexDirection: "column", gap: 1 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", flexShrink: 0 }}>
				<Typography variant="body2" data-testid={ids.jsonCounts}>
					{t("jsonView.counts", { forms: view.counts.forms, fields: view.counts.fields, removed: view.counts.removed })}
				</Typography>
				<ToggleButtonGroup exclusive size="small" value={mode} onChange={(_, next: Mode | null) => next && choose(next)} aria-label={t("jsonView.mode.label")}>
					{modes.map((candidate) => (
						<ToggleButton key={candidate} value={candidate} data-testid={ids.jsonViewMode(candidate)}>
							{t(`jsonView.mode.${candidate}`)}
						</ToggleButton>
					))}
				</ToggleButtonGroup>
				<Box sx={{ flex: 1 }} />
				{copied && <Chip size="small" color="success" label={t("jsonView.copied")} data-testid={ids.jsonCopied} role="status" />}
			</Box>
			<Alert severity="info" icon={false} sx={{ py: 0, flexShrink: 0 }}>
				{t("jsonView.readOnly")}
			</Alert>
			<Box sx={{ flex: 1, minHeight: 0, position: "relative" }}>
				<Pane active={mode === "cards"}>
					<JsonCardsView request={request} onShowInJson={showInJson} />
				</Pane>
				{visited.has("split") && (
					<Pane active={mode === "split"}>
						<JsonSplitView request={request} lines={view.lines} />
					</Pane>
				)}
				{visited.has("json") && (
					<Pane active={mode === "json"}>
						<JsonTextView lines={view.lines} target={target} />
					</Pane>
				)}
			</Box>
		</Box>
	);
}
