import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DataObjectIcon from "@mui/icons-material/DataObject";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Box, Button, Chip, FormControlLabel, IconButton, Paper, Switch, Typography } from "@mui/material";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { fieldTypeIcons } from "../model/fieldTypes";
import type { RequestField, RequestForm, TemplateRequest } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import { JsonLines } from "./JsonLines";
import { JsonNavigation } from "./JsonNavigation";
import { anchorOf, buildLines, elementJson } from "./model";

/** The attributes of an element without its children and without empty ones, as `[key, text]`. */
function detailRows(element: RequestForm | RequestField): [string, string][] {
	return Object.entries(element)
		.filter(([key, value]) => key !== "form_fields" && key !== "child_forms" && value !== null && value !== undefined && !(Array.isArray(value) && value.length === 0))
		.map(([key, value]) => [key, typeof value === "string" ? value : JSON.stringify(value)]);
}

/** A set of anchors that is open, with its changes. */
function useAnchorSet() {
	const [set, setSet] = useState<ReadonlySet<string>>(new Set());
	return {
		has: (anchor: string) => set.has(anchor),
		toggle: (anchor: string) =>
			setSet((current) => {
				const next = new Set(current);
				if (!next.delete(anchor)) next.add(anchor);
				return next;
			}),
		replace: (anchors: Iterable<string>) => setSet(new Set(anchors)),
	};
}

type Anchors = ReturnType<typeof useAnchorSet>;

interface Controls {
	details: Anchors;
	raw: Anchors;
	showRemoved: boolean;
}

function collectAnchors(forms: RequestForm[], into: string[] = []): string[] {
	for (const form of forms) {
		into.push(anchorOf.form(form.form_id));
		for (const field of form.form_fields) {
			into.push(anchorOf.field(field.field_id));
			collectAnchors(field.child_forms ?? [], into);
		}
	}
	return into;
}

function RawData({ anchor, element }: { anchor: string; element: RequestForm | RequestField }) {
	const { t } = useTranslation("process-builder");
	const lines = useMemo(() => buildLines(element), [element]);
	return (
		<Box sx={{ mt: 1, p: 1, bgcolor: "action.hover", borderRadius: 1 }}>
			<Box sx={{ display: "flex", justifyContent: "flex-end" }}>
				<Button size="small" startIcon={<ContentCopyIcon fontSize="small" />} onClick={() => void navigator.clipboard?.writeText(elementJson(element))} data-testid={ids.jsonRawCopy(anchor)}>
					{t("jsonView.copyRaw")}
				</Button>
			</Box>
			<Box data-testid={ids.jsonRaw(anchor)} sx={{ overflowX: "auto" }}>
				<JsonLines lines={lines} />
			</Box>
		</Box>
	);
}

/** The two buttons of a card and what they open under its head. */
function CardExtras({ anchor, element, controls }: { anchor: string; element: RequestForm | RequestField; controls: Controls }) {
	const { t } = useTranslation("process-builder");
	const detailsOpen = controls.details.has(anchor);
	const rawOpen = controls.raw.has(anchor);
	return {
		buttons: (
			<Box sx={{ display: "flex", flexShrink: 0 }}>
				<IconButton size="small" title={t("jsonView.details")} aria-label={t("jsonView.details")} aria-expanded={detailsOpen} onClick={() => controls.details.toggle(anchor)} data-testid={ids.jsonDetailsToggle(anchor)}>
					<ExpandMoreIcon fontSize="small" sx={{ transform: detailsOpen ? "rotate(180deg)" : undefined }} />
				</IconButton>
				<IconButton size="small" title={t("jsonView.raw")} aria-label={t("jsonView.raw")} aria-expanded={rawOpen} onClick={() => controls.raw.toggle(anchor)} data-testid={ids.jsonRawToggle(anchor)}>
					<DataObjectIcon fontSize="small" color={rawOpen ? "primary" : "inherit"} />
				</IconButton>
			</Box>
		),
		body: (
			<>
				{detailsOpen && (
					<Box component="dl" data-testid={ids.jsonDetails(anchor)} sx={{ m: 0, mt: 1, display: "grid", gridTemplateColumns: "max-content 1fr", columnGap: 2, rowGap: 0.25 }}>
						{detailRows(element).map(([key, value]) => (
							<Box key={key} sx={{ display: "contents" }}>
								<Typography component="dt" variant="caption" sx={{ fontFamily: "monospace", color: "text.secondary" }}>
									{key}
								</Typography>
								<Typography component="dd" variant="caption" sx={{ m: 0, fontFamily: "monospace", wordBreak: "break-all" }}>
									{value}
								</Typography>
							</Box>
						))}
					</Box>
				)}
				{rawOpen && <RawData anchor={anchor} element={element} />}
			</>
		),
	};
}

function RemovedChip() {
	const { t } = useTranslation("process-builder");
	return <Chip size="small" color="error" variant="outlined" label={t("jsonView.removed")} />;
}

function FieldCard({ field, controls }: { field: RequestField; controls: Controls }) {
	const anchor = anchorOf.field(field.field_id);
	const extras = CardExtras({ anchor, element: field, controls });
	const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
	const removed = field.active === false;
	if (removed && !controls.showRemoved) return null;
	return (
		<Box data-anchor={anchor} data-testid={ids.jsonCard(anchor)} data-removed={removed ? "true" : undefined} sx={{ border: 1, borderColor: "divider", borderStyle: removed ? "dashed" : "solid", borderRadius: 1, p: 1, opacity: removed ? 0.55 : 1 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
				{Icon && <Icon fontSize="small" />}
				<Typography variant="body2" sx={{ fontWeight: 500 }}>
					{field.field_label}
				</Typography>
				<Chip size="small" label={field.field_type} />
				{removed && <RemovedChip />}
				<Typography variant="caption" noWrap title={field.field_name} sx={{ flex: 1, minWidth: 0, fontFamily: "monospace", color: "text.secondary" }}>
					{field.field_name}
				</Typography>
				{extras.buttons}
			</Box>
			{extras.body}
			{(field.child_forms ?? []).map((child) => (
				<FormCard key={child.form_id} form={child} controls={controls} sub />
			))}
		</Box>
	);
}

function FormCard({ form, controls, sub }: { form: RequestForm; controls: Controls; sub?: boolean }) {
	const { t } = useTranslation("process-builder");
	const anchor = anchorOf.form(form.form_id);
	const extras = CardExtras({ anchor, element: form, controls });
	const removed = form.active === false;
	if (removed && !controls.showRemoved) return null;
	const FormIcon = fieldTypeIcons.form;
	const activeFields = form.form_fields.filter((field) => field.active !== false).length;
	return (
		<Paper
			elevation={1}
			data-anchor={anchor}
			data-testid={ids.jsonCard(anchor)}
			data-removed={removed ? "true" : undefined}
			sx={{ p: 1.5, mt: sub ? 1 : 0, ml: sub ? 3 : 0, borderLeft: sub ? 4 : 0, borderColor: "warning.main", opacity: removed ? 0.55 : 1, border: removed ? "1px dashed" : undefined, ...(removed ? { borderColor: "divider" } : {}) }}
		>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
				<FormIcon fontSize="small" />
				<Typography variant="subtitle2">{form.form_label}</Typography>
				{removed && <RemovedChip />}
				<Typography variant="caption" noWrap title={form.form_name} sx={{ flex: 1, minWidth: 0, fontFamily: "monospace", color: "text.secondary" }}>
					{form.form_name}
				</Typography>
				<Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
					{t("jsonView.fieldCount", { count: activeFields })} · {t("jsonView.position", { position: form.form_position })}
				</Typography>
				{extras.buttons}
			</Box>
			{extras.body}
			<Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, mt: 1 }}>
				{form.form_fields.map((field) => (
					<FieldCard key={field.field_id} field={field} controls={controls} />
				))}
			</Box>
		</Paper>
	);
}

/** The view „Karten“: a card per form and field with details and raw data; open and closed are kept per card. */
export function JsonCardsView({ request }: { request: TemplateRequest }): ReactNode {
	const { t } = useTranslation("process-builder");
	const [showRemoved, setShowRemoved] = useState(true);
	const details = useAnchorSet();
	const raw = useAnchorSet();
	const forms = request.flatMap((process) => process.forms);
	const controls: Controls = { details, raw, showRemoved };
	const list = useRef<HTMLDivElement>(null);
	const [selected, setSelected] = useState<string | undefined>();
	/** Brings the card of a form to the top of the list. */
	const goTo = (anchor: string) => {
		setSelected(anchor);
		const container = list.current;
		const card = container?.querySelector<HTMLElement>(`[data-anchor="${anchor}"]`);
		if (!container || !card) return;
		const top = card.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
		container.scrollTo({ top, behavior: "smooth" });
	};
	return (
		<Box sx={{ height: "100%", display: "flex", flexDirection: "column", minHeight: 0 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1, pb: 1, flexShrink: 0 }}>
				<FormControlLabel control={<Switch size="small" checked={showRemoved} onChange={(_, checked) => setShowRemoved(checked)} slotProps={{ input: { "data-testid": ids.jsonShowRemoved } as object }} />} label={t("jsonView.showRemoved")} />
				<Box sx={{ flex: 1 }} />
				<Button size="small" onClick={() => details.replace(collectAnchors(forms))} data-testid={ids.jsonExpandAll}>
					{t("jsonView.expandAll")}
				</Button>
				<Button size="small" onClick={() => details.replace([])} data-testid={ids.jsonCollapseAll}>
					{t("jsonView.collapseAll")}
				</Button>
			</Box>
			<Box sx={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "minmax(160px, 240px) 1fr", gap: 2 }}>
				<JsonNavigation forms={forms} showRemoved={showRemoved} selected={selected} onSelect={goTo} />
				<Box ref={list} sx={{ minHeight: 0, overflow: "auto", display: "flex", flexDirection: "column", gap: 1.5 }}>
					{forms.map((form) => (
						<FormCard key={form.form_id} form={form} controls={controls} />
					))}
				</Box>
			</Box>
		</Box>
	);
}
