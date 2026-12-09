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
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { fieldBadges } from "../model/fieldInfo";
import { fieldTypeIcons } from "../model/fieldTypes";
import type { RequestField, RequestForm, TemplateRequest } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import { JsonLines } from "./JsonLines";
import { JsonNavigation, type JsonNavigationHandle } from "./JsonNavigation";
import { allOpen, ancestorForms, elementAnchors, formAnchors, searchCards, toggleAll } from "./cardsState";
import { CardBit, CardsStore } from "./cardsStore";
import { topAnchor } from "./scrollSync";
import { anchorOf, buildLines, elementJson } from "./model";

/** The attributes of an element without its children and without empty ones, as `[key, text]`. */
function detailRows(element: RequestForm | RequestField): [string, string][] {
	return Object.entries(element)
		.filter(([key, value]) => key !== "form_fields" && key !== "child_forms" && value !== null && value !== undefined && !(Array.isArray(value) && value.length === 0))
		.map(([key, value]) => [key, typeof value === "string" ? value : JSON.stringify(value)]);
}

/** What every card needs: the store of the states of all cards, and the way to show an element in the tab „JSON“. Stable, so that cards can skip rendering. */
interface Cards {
	store: CardsStore;
	showInJson(anchor: string): void;
}

/** The state of one card as bits of `CardBit`; the card renders again only when its own state changes. */
function useCardMask(store: CardsStore, anchor: string): number {
	const subscribe = useCallback((listener: () => void) => store.subscribe(anchor, listener), [store, anchor]);
	return useSyncExternalStore(subscribe, () => store.getMask(anchor));
}

function RawData({ anchor, element }: { anchor: string; element: RequestForm | RequestField }) {
	const { t } = useTranslation("process-builder");
	// Only the element itself: what is below it is told in a note and stays in the tab „JSON“; „Kopieren“ still copies all of it.
	const lines = useMemo(
		() =>
			buildLines(element, (key, value) => {
				if (!Array.isArray(value)) return undefined;
				if (key === "form_fields") return t("jsonView.rawFields", { count: value.length });
				if (key === "child_forms") return t("jsonView.rawSubforms", { count: value.length });
				return undefined;
			}),
		[element, t],
	);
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
function CardExtras({ anchor, element, cards, mask }: { anchor: string; element: RequestForm | RequestField; cards: Cards; mask: number }) {
	const { t } = useTranslation("process-builder");
	const detailsOpen = (mask & CardBit.details) !== 0;
	const rawOpen = (mask & CardBit.raw) !== 0;
	return {
		buttons: (
			<Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
				<IconButton size="small" title={t("jsonView.details")} aria-label={t("jsonView.details")} aria-expanded={detailsOpen} onClick={() => cards.store.toggleDetails(anchor)} data-testid={ids.jsonDetailsToggle(anchor)}>
					<ExpandMoreIcon fontSize="small" sx={{ transform: detailsOpen ? "rotate(180deg)" : undefined }} />
				</IconButton>
				<CardCopy anchor={anchor} element={element} />
				<IconButton size="small" title={t("jsonView.showInJson")} aria-label={t("jsonView.showInJson")} onClick={() => cards.showInJson(anchor)} data-testid={ids.jsonJump(anchor)}>
					<FindInPageOutlinedIcon fontSize="small" />
				</IconButton>
				<IconButton size="small" title={t("jsonView.raw")} aria-label={t("jsonView.raw")} aria-expanded={rawOpen} onClick={() => cards.store.toggleRaw(anchor)} data-testid={ids.jsonRawToggle(anchor)}>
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

const FieldCard = memo(function FieldCard({ field, cards, depth }: { field: RequestField; cards: Cards; depth: number }) {
	const { t } = useTranslation("process-builder");
	const anchor = anchorOf.field(field.field_id);
	const mask = useCardMask(cards.store, anchor);
	const extras = CardExtras({ anchor, element: field, cards, mask });
	const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
	const removed = field.active === false;
	if ((removed && !(mask & CardBit.showRemoved)) || !(mask & CardBit.visible)) return null;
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
				<FormCard key={child.form_id} form={child} cards={cards} depth={depth + 1} />
			))}
		</Box>
	);
});

const FormCard = memo(function FormCard({ form, cards, depth }: { form: RequestForm; cards: Cards; depth: number }) {
	const { t } = useTranslation("process-builder");
	const anchor = anchorOf.form(form.form_id);
	const mask = useCardMask(cards.store, anchor);
	const extras = CardExtras({ anchor, element: form, cards, mask });
	const removed = form.active === false;
	if ((removed && !(mask & CardBit.showRemoved)) || !(mask & CardBit.visible)) return null;
	const root = depth === 0;
	const open = (mask & CardBit.open) !== 0;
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
				<IconButton size="small" title={t("jsonView.formToggle")} aria-label={t("jsonView.formToggle")} aria-expanded={open} onClick={() => cards.store.toggleForm(anchor)} data-testid={ids.jsonFormToggle(anchor)}>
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
							<FieldCard key={field.field_id} field={field} cards={cards} depth={depth} />
						))}
					</Box>
				)}
			</Box>
		</Paper>
	);
});

/** The view „Karten“: a card per form and field with details and raw data; open and closed are kept per card. */
export function JsonCardsView({ request, onShowInJson }: { request: TemplateRequest; onShowInJson?: (anchor: string) => void }): ReactNode {
	const { t } = useTranslation("process-builder");
	const [showRemoved, setShowRemoved] = useState(true);
	const [query, setQuery] = useState("");
	const forms = useMemo(() => request.flatMap((process) => process.forms), [request]);
	const everyForm = useMemo(() => formAnchors(forms), [forms]);
	const everyElement = useMemo(() => elementAnchors(forms), [forms]);
	const [store] = useState(() => new CardsStore(everyForm));
	// The toolbar depends on the sets as a whole; the cards listen to their own anchor and do not render with it.
	useSyncExternalStore(store.subscribeAll.bind(store), store.getVersion);
	const search = useMemo(() => searchCards(forms, query, showRemoved), [forms, query, showRemoved]);
	useLayoutEffect(() => store.setSearch(search), [store, search]);
	useLayoutEffect(() => store.setShowRemoved(showRemoved), [store, showRemoved]);
	const showInJson = useRef(onShowInJson);
	useLayoutEffect(() => {
		showInJson.current = onShowInJson;
	});
	const cards = useMemo<Cards>(() => ({ store, showInJson: (anchor) => showInJson.current?.(anchor) }), [store]);
	const list = useRef<HTMLDivElement>(null);
	const nav = useRef<JsonNavigationHandle>(null);
	const frame = useRef<number | undefined>(undefined);
	useEffect(() => () => (frame.current === undefined ? undefined : cancelAnimationFrame(frame.current)), []);
	const allDetails = allOpen(everyElement, store.details);
	const allForms = allOpen(everyForm, store.openForms);
	/** Brings the card of a form to the top of the list, after opening the forms around it. */
	const goTo = (anchor: string) => {
		flushSync(() => store.addOpenForms(ancestorForms(forms, anchor)));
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
				<Button size="small" startIcon={allDetails ? <UnfoldLessIcon /> : <UnfoldMoreIcon />} onClick={() => store.setDetails(toggleAll(everyElement, store.details))} data-testid={ids.jsonDetailsAll}>
					{t(allDetails ? "jsonView.collapseAll" : "jsonView.expandAll")}
				</Button>
				<Button size="small" startIcon={allForms ? <FolderOpenOutlinedIcon /> : <FolderOutlinedIcon />} onClick={() => store.setOpenForms(toggleAll(everyForm, store.openForms))} data-testid={ids.jsonFormsAll}>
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
						<FormCard key={form.form_id} form={form} cards={cards} depth={0} />
					))}
				</Box>
			</Box>
		</Box>
	);
}
