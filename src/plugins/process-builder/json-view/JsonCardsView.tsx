import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DataObjectIcon from "@mui/icons-material/DataObject";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FindInPageOutlinedIcon from "@mui/icons-material/FindInPageOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import { Box, Button, Chip, FormControlLabel, IconButton, InputAdornment, Paper, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { fieldBadges } from "../model/fieldInfo";
import { fieldTypeIcons } from "../model/fieldTypes";
import type { RequestField, RequestForm, TemplateRequest } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import { JsonLines } from "./JsonLines";
import { JsonNavigation, type JsonNavigationHandle } from "./JsonNavigation";
import { allOpen, ancestorForms, elementAnchors, formAnchors, searchCards, toggleAll } from "./cardsState";
import { topAnchor } from "./scrollSync";
import { anchorOf, buildLines, elementJson } from "./model";

/** The attributes of an element without its children and without empty ones, as `[key, text]`. */
function detailRows(element: RequestForm | RequestField): [string, string][] {
	return Object.entries(element)
		.filter(([key, value]) => key !== "form_fields" && key !== "child_forms" && value !== null && value !== undefined && !(Array.isArray(value) && value.length === 0))
		.map(([key, value]) => [key, typeof value === "string" ? value : JSON.stringify(value)]);
}

/** A set of anchors that is open, with its changes. */
function useAnchorSet(initial: Iterable<string> = []) {
	const [set, setSet] = useState<ReadonlySet<string>>(() => new Set(initial));
	return {
		set,
		has: (anchor: string) => set.has(anchor),
		add: (anchors: Iterable<string>) => setSet((current) => new Set([...current, ...anchors])),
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
	/** The forms that show their fields. */
	openForms: Anchors;
	showRemoved: boolean;
	/** Whether a card stays while searching. */
	visible(anchor: string): boolean;
	/** Whether a form is opened by the search (it holds a hit). */
	openedBySearch(anchor: string): boolean;
	showInJson(anchor: string): void;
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

/** The copy button of a card head: copies the JSON of the element and says so for a moment; without a clipboard there is none. */
function CardCopy({ anchor, element }: { anchor: string; element: RequestForm | RequestField }) {
	const { t } = useTranslation("process-builder");
	const [copied, setCopied] = useState(false);
	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), 1500);
		return () => clearTimeout(timer);
	}, [copied]);
	if (typeof navigator === "undefined" || !navigator.clipboard) return null;
	return (
		<>
			{copied && (
				<Typography variant="caption" color="success.main" role="status">
					{t("jsonView.copiedShort")}
				</Typography>
			)}
			<IconButton
				size="small"
				title={t("jsonView.copyElement")}
				aria-label={t("jsonView.copyElement")}
				onClick={() => void navigator.clipboard.writeText(elementJson(element)).then(() => setCopied(true))}
				data-testid={ids.jsonCardCopy(anchor)}
			>
				{copied ? <CheckIcon fontSize="small" color="success" /> : <ContentCopyIcon fontSize="small" />}
			</IconButton>
		</>
	);
}

/** The buttons of a card head and what they open under it. */
function CardExtras({ anchor, element, controls }: { anchor: string; element: RequestForm | RequestField; controls: Controls }) {
	const { t } = useTranslation("process-builder");
	const detailsOpen = controls.details.has(anchor);
	const rawOpen = controls.raw.has(anchor);
	return {
		buttons: (
			<Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
				<CardCopy anchor={anchor} element={element} />
				<IconButton size="small" title={t("jsonView.details")} aria-label={t("jsonView.details")} aria-expanded={detailsOpen} onClick={() => controls.details.toggle(anchor)} data-testid={ids.jsonDetailsToggle(anchor)}>
					<ExpandMoreIcon fontSize="small" sx={{ transform: detailsOpen ? "rotate(180deg)" : undefined }} />
				</IconButton>
				<IconButton size="small" title={t("jsonView.showInJson")} aria-label={t("jsonView.showInJson")} onClick={() => controls.showInJson(anchor)} data-testid={ids.jsonJump(anchor)}>
					<FindInPageOutlinedIcon fontSize="small" />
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

/** The height of a form head; fixed, so that stuck heads of nested forms stack by `depth`. */
const headHeight = 44;

function FieldCard({ field, controls, depth }: { field: RequestField; controls: Controls; depth: number }) {
	const { t } = useTranslation("process-builder");
	const anchor = anchorOf.field(field.field_id);
	const extras = CardExtras({ anchor, element: field, controls });
	const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
	const removed = field.active === false;
	if ((removed && !controls.showRemoved) || !controls.visible(anchor)) return null;
	return (
		<Box data-anchor={anchor} data-testid={ids.jsonCard(anchor)} data-removed={removed ? "true" : undefined} sx={{ border: 1, borderColor: "divider", borderStyle: removed ? "dashed" : "solid", borderRadius: 1, p: 1, opacity: removed ? 0.55 : 1 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
				{Icon && <Icon fontSize="small" />}
				<Typography variant="body2" sx={{ fontWeight: 500 }}>
					{field.field_label}
				</Typography>
				<Chip size="small" label={field.field_type} />
				{fieldBadges(field).map((badge) => (
					<Chip key={badge} size="small" variant="outlined" color="primary" label={t(`fields.badge.${badge}`)} data-testid={ids.jsonBadge(anchor, badge)} />
				))}
				{removed && <RemovedChip />}
				<Typography variant="caption" noWrap title={field.field_name} sx={{ flex: 1, minWidth: 0, fontFamily: "monospace", color: "text.secondary" }}>
					{field.field_name}
				</Typography>
				{extras.buttons}
			</Box>
			{extras.body}
			{(field.child_forms ?? []).map((child) => (
				<FormCard key={child.form_id} form={child} controls={controls} depth={depth + 1} />
			))}
		</Box>
	);
}

function FormCard({ form, controls, depth }: { form: RequestForm; controls: Controls; depth: number }) {
	const { t } = useTranslation("process-builder");
	const anchor = anchorOf.form(form.form_id);
	const extras = CardExtras({ anchor, element: form, controls });
	const removed = form.active === false;
	if ((removed && !controls.showRemoved) || !controls.visible(anchor)) return null;
	const root = depth === 0;
	const open = controls.openForms.has(anchor) || controls.openedBySearch(anchor);
	const FormIcon = fieldTypeIcons.form;
	const activeFields = form.form_fields.filter((field) => field.active !== false).length;
	return (
		<Paper
			elevation={root ? 3 : 1}
			data-anchor={anchor}
			data-testid={ids.jsonCard(anchor)}
			data-root={root ? "true" : undefined}
			data-removed={removed ? "true" : undefined}
			sx={{ mt: root ? 0 : 1, ml: root ? 0 : 3, borderLeft: 4, borderColor: root ? "primary.main" : "warning.main", opacity: removed ? 0.55 : 1, border: removed ? "1px dashed" : undefined, ...(removed ? { borderColor: "divider" } : {}) }}
		>
			<Box
				sx={{
					position: "sticky",
					top: depth * headHeight,
					zIndex: 10 - depth,
					height: headHeight,
					boxSizing: "border-box",
					px: 1,
					display: "flex",
					alignItems: "center",
					gap: 1,
					bgcolor: "inherit",
					backgroundImage: "inherit",
					borderBottom: root && open ? 1 : 0,
					borderColor: "divider",
					borderRadius: 1,
				}}
			>
				<IconButton size="small" title={t("jsonView.formToggle")} aria-label={t("jsonView.formToggle")} aria-expanded={open} onClick={() => controls.openForms.toggle(anchor)} data-testid={ids.jsonFormToggle(anchor)}>
					<ExpandMoreIcon fontSize="small" sx={{ transform: open ? undefined : "rotate(-90deg)" }} />
				</IconButton>
				<Box sx={{ display: "flex", color: root ? "primary.main" : "inherit" }}>
					<FormIcon fontSize="small" />
				</Box>
				<Typography variant={root ? "subtitle1" : "subtitle2"} sx={{ fontWeight: root ? 700 : 600 }}>
					{form.form_label}
				</Typography>
				{removed && <RemovedChip />}
				<Typography variant="caption" noWrap title={form.form_name} sx={{ flex: 1, minWidth: 0, fontFamily: "monospace", color: "text.secondary" }}>
					{form.form_name}
				</Typography>
				<Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
					{t("jsonView.fieldCount", { count: activeFields })} · {t("jsonView.position", { position: form.form_position })}
				</Typography>
				{extras.buttons}
			</Box>
			<Box sx={{ px: 1.5, pb: 1.5 }}>
				{extras.body}
				{open && (
					<Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, mt: 1, ml: 1, pl: 1.5, borderLeft: 1, borderColor: "divider" }}>
						{form.form_fields.map((field) => (
							<FieldCard key={field.field_id} field={field} controls={controls} depth={depth} />
						))}
					</Box>
				)}
			</Box>
		</Paper>
	);
}

/** The view „Karten“: a card per form and field with details and raw data; open and closed are kept per card. */
export function JsonCardsView({ request, onShowInJson }: { request: TemplateRequest; onShowInJson?: (anchor: string) => void }): ReactNode {
	const { t } = useTranslation("process-builder");
	const [showRemoved, setShowRemoved] = useState(true);
	const [query, setQuery] = useState("");
	const details = useAnchorSet();
	const raw = useAnchorSet();
	const forms = useMemo(() => request.flatMap((process) => process.forms), [request]);
	const everyForm = useMemo(() => formAnchors(forms), [forms]);
	const everyElement = useMemo(() => elementAnchors(forms), [forms]);
	const openForms = useAnchorSet(everyForm);
	const search = useMemo(() => searchCards(forms, query, showRemoved), [forms, query, showRemoved]);
	const controls: Controls = {
		details,
		raw,
		openForms,
		showRemoved,
		visible: (anchor) => search === undefined || search.visible.has(anchor),
		openedBySearch: (anchor) => search?.openForms.has(anchor) ?? false,
		showInJson: (anchor) => onShowInJson?.(anchor),
	};
	const list = useRef<HTMLDivElement>(null);
	const nav = useRef<JsonNavigationHandle>(null);
	const frame = useRef<number | undefined>(undefined);
	useEffect(() => () => (frame.current === undefined ? undefined : cancelAnimationFrame(frame.current)), []);
	const allDetails = allOpen(everyElement, details.set);
	const allForms = allOpen(everyForm, openForms.set);
	/** Brings the card of a form to the top of the list, after opening the forms around it. */
	const goTo = (anchor: string) => {
		flushSync(() => openForms.add(ancestorForms(forms, anchor)));
		const container = list.current;
		const card = container?.querySelector<HTMLElement>(`[data-anchor="${anchor}"]`);
		if (!container || !card) return;
		const top = card.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
		container.scrollTo({ top, behavior: "smooth" });
	};
	/** Once per frame: marks in the navigation the form at the top of the list (only the form heads are measured). */
	const followScroll = () => {
		if (frame.current !== undefined) return;
		frame.current = requestAnimationFrame(() => {
			frame.current = undefined;
			const container = list.current;
			if (!container) return;
			const base = container.getBoundingClientRect().top - container.scrollTop;
			const positions = [...container.querySelectorAll<HTMLElement>("[data-anchor^='form:']")].map((element) => ({ anchor: element.dataset.anchor!, top: element.getBoundingClientRect().top - base }));
			nav.current?.select(topAnchor(positions, container.scrollTop));
		});
	};
	return (
		<Box sx={{ height: "100%", display: "flex", flexDirection: "column", minHeight: 0 }}>
			<Box sx={{ display: "flex", alignItems: "center", gap: 1, pb: 1, flexShrink: 0, flexWrap: "wrap" }}>
				<TextField
					size="small"
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder={t("jsonView.searchPlaceholder")}
					slotProps={{
						htmlInput: { "data-testid": ids.jsonSearch, "aria-label": t("jsonView.searchPlaceholder") },
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<SearchIcon fontSize="small" />
								</InputAdornment>
							),
							endAdornment:
								query === "" ? undefined : (
									<InputAdornment position="end">
										<IconButton size="small" edge="end" title={t("jsonView.clearSearch")} aria-label={t("jsonView.clearSearch")} onClick={() => setQuery("")} data-testid={ids.jsonSearchClear}>
											<ClearIcon fontSize="small" />
										</IconButton>
									</InputAdornment>
								),
						},
					}}
					sx={{ minWidth: 260 }}
				/>
				{search && (
					<Typography variant="body2" color="text.secondary" data-testid={ids.jsonSearchCount}>
						{t("jsonView.searchCount", { count: search.matches })}
					</Typography>
				)}
				<FormControlLabel control={<Switch size="small" checked={showRemoved} onChange={(_, checked) => setShowRemoved(checked)} slotProps={{ input: { "data-testid": ids.jsonShowRemoved } as object }} />} label={t("jsonView.showRemoved")} />
				<Box sx={{ flex: 1 }} />
				<Button size="small" startIcon={allDetails ? <UnfoldLessIcon /> : <UnfoldMoreIcon />} onClick={() => details.replace(toggleAll(everyElement, details.set))} data-testid={ids.jsonDetailsAll}>
					{t(allDetails ? "jsonView.collapseAll" : "jsonView.expandAll")}
				</Button>
				<Button size="small" startIcon={allForms ? <FolderOpenOutlinedIcon /> : <FolderOutlinedIcon />} onClick={() => openForms.replace(toggleAll(everyForm, openForms.set))} data-testid={ids.jsonFormsAll}>
					{t(allForms ? "jsonView.formsCollapseAll" : "jsonView.formsExpandAll")}
				</Button>
			</Box>
			<Box sx={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "minmax(160px, 240px) 1fr", gap: 2 }}>
				<JsonNavigation ref={nav} forms={forms} showRemoved={showRemoved} visible={search?.visible} onSelect={goTo} />
				<Box ref={list} onScroll={followScroll} sx={{ minHeight: 0, overflow: "auto", display: "flex", flexDirection: "column", gap: 1.5 }}>
					{search?.matches === 0 && (
						<Typography data-testid={ids.jsonNoHits} color="text.secondary" sx={{ p: 2 }}>
							{t("jsonView.noHits")}
						</Typography>
					)}
					{forms.map((form) => (
						<FormCard key={form.form_id} form={form} controls={controls} depth={0} />
					))}
				</Box>
			</Box>
		</Box>
	);
}
