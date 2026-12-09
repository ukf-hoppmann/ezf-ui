import { Box, Chip, Typography } from "@mui/material";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { fieldTypeIcons } from "../model/fieldTypes";
import type { RequestField, RequestForm, TemplateRequest } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import { JsonLines, type JsonLinesHandle } from "./JsonLines";
import { anchorOf, type JsonLine } from "./model";
import { topAnchor, type AnchorPosition } from "./scrollSync";

type Side = "tree" | "text";

/** How long a column stays quiet after the other one made it scroll (no scroll event of its own for this long ends the wait). */
const quietMs = 150;

const columnSx = { minWidth: 0, height: "100%", overflow: "auto", boxSizing: "border-box", p: 1, border: 1, borderColor: "divider", borderRadius: 1 } as const;

/** The anchored elements of a column in document order with the distance of their upper edge from the top of its content. */
interface Measured {
	positions: AnchorPosition[];
	elements: Map<string, HTMLElement>;
}

function measure(column: HTMLElement): Measured {
	const base = column.getBoundingClientRect().top - column.scrollTop;
	const positions: AnchorPosition[] = [];
	const elements = new Map<string, HTMLElement>();
	for (const element of column.querySelectorAll<HTMLElement>("[data-anchor]")) {
		const anchor = element.dataset.anchor!;
		positions.push({ anchor, top: element.getBoundingClientRect().top - base });
		elements.set(anchor, element);
	}
	return { positions, elements };
}

const activeSx = { "&[data-active='true']": { bgcolor: "action.selected" } } as const;

interface TreeProps {
	onChoose(anchor: string): void;
}

function FieldNode({ field, onChoose }: TreeProps & { field: RequestField }) {
	const anchor = anchorOf.field(field.field_id);
	const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
	const removed = field.active === false;
	return (
		<Box
			data-anchor={anchor}
			data-testid={ids.jsonCard(anchor)}
			data-removed={removed ? "true" : undefined}
			onClick={(event) => {
				event.stopPropagation();
				onChoose(anchor);
			}}
			sx={{ cursor: "pointer", border: 1, borderColor: "divider", borderStyle: removed ? "dashed" : "solid", borderRadius: 1, p: 0.75, opacity: removed ? 0.55 : 1, ...activeSx }}
		>
			<Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
				{Icon && <Icon fontSize="small" />}
				<Typography variant="body2" sx={{ fontWeight: 500 }}>
					{field.field_label}
				</Typography>
				<Chip size="small" label={field.field_type} />
				<Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>
					#{field.field_order}
				</Typography>
			</Box>
			<Typography variant="caption" noWrap component="div" title={field.field_name} sx={{ fontFamily: "monospace", color: "text.secondary" }}>
				{field.field_name}
			</Typography>
			{(field.child_forms ?? []).map((child) => (
				<FormNode key={child.form_id} form={child} onChoose={onChoose} sub />
			))}
		</Box>
	);
}

function FormNode({ form, onChoose, sub }: TreeProps & { form: RequestForm; sub?: boolean }) {
	const anchor = anchorOf.form(form.form_id);
	const removed = form.active === false;
	return (
		<Box
			data-anchor={anchor}
			data-testid={ids.jsonCard(anchor)}
			data-removed={removed ? "true" : undefined}
			onClick={(event) => {
				event.stopPropagation();
				onChoose(anchor);
			}}
			sx={{ cursor: "pointer", mt: sub ? 0.75 : 0, ml: sub ? 2 : 0, p: 0.75, borderLeft: 4, borderColor: sub ? "warning.main" : "primary.main", border: removed ? "1px dashed" : undefined, ...(removed ? { borderColor: "divider" } : {}), opacity: removed ? 0.55 : 1, bgcolor: "action.hover", borderRadius: 1, ...activeSx }}
		>
			<Typography variant="subtitle2">{form.form_label}</Typography>
			<Typography variant="caption" noWrap component="div" title={form.form_name} sx={{ fontFamily: "monospace", color: "text.secondary" }}>
				{form.form_name}
			</Typography>
			<Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 0.5 }}>
				{form.form_fields.map((field) => (
					<FieldNode key={field.field_id} field={field} onChoose={onChoose} />
				))}
			</Box>
		</Box>
	);
}

/** The structure; it does not depend on the mark, so it is never rendered again while scrolling. */
const Tree = memo(function Tree({ forms, onChoose }: TreeProps & { forms: RequestForm[] }) {
	return (
		<>
			{forms.map((form) => (
				<FormNode key={form.form_id} form={form} onChoose={onChoose} />
			))}
		</>
	);
});

/**
 * The view „Baum + JSON“: the structure on the left, the whole JSON on the
 * right, each column with its own scroll. Scrolling one brings the same
 * element in the other to the same place, the top element is marked in both,
 * and a click on a card on the left jumps there on the right.
 *
 * For long templates nothing here renders again while scrolling: the upper
 * edges of the anchored elements are measured once (and again when a column
 * changes its size), scroll events are handled once per frame, and the mark is
 * set on the elements directly (`data-active`).
 */
export function JsonSplitView({ request, lines }: { request: TemplateRequest; lines: JsonLine[] }): ReactNode {
	const treeRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLDivElement>(null);
	const linesRef = useRef<JsonLinesHandle>(null);
	const measured = useRef<Record<Side, Measured>>({ tree: { positions: [], elements: new Map() }, text: { positions: [], elements: new Map() } });
	const active = useRef<string | undefined>(undefined);
	const markedTree = useRef<HTMLElement | undefined>(undefined);
	const frame = useRef<Record<Side, number | undefined>>({ tree: undefined, text: undefined });
	// The column that made the other one scroll; scroll events of the other one are not answered until it was quiet.
	const lock = useRef<{ side: Side; timer: ReturnType<typeof setTimeout> } | undefined>(undefined);

	const column = (side: Side) => (side === "tree" ? treeRef.current : textRef.current);
	const remeasure = useCallback(() => {
		for (const side of ["tree", "text"] as const) {
			const element = side === "tree" ? treeRef.current : textRef.current;
			if (element) measured.current[side] = measure(element);
		}
	}, []);

	// Measure once after the first layout and whenever a column changes its size.
	useLayoutEffect(() => {
		remeasure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(remeasure);
		if (treeRef.current) observer.observe(treeRef.current);
		if (textRef.current) observer.observe(textRef.current);
		return () => observer.disconnect();
	}, [remeasure, request, lines]);
	useEffect(
		() => () => {
			clearTimeout(lock.current?.timer);
			for (const side of ["tree", "text"] as const) if (frame.current[side] !== undefined) cancelAnimationFrame(frame.current[side]!);
		},
		[],
	);

	const holdLock = (side: Side) => {
		clearTimeout(lock.current?.timer);
		lock.current = { side, timer: setTimeout(() => (lock.current = undefined), quietMs) };
	};

	/** Marks the element in both columns; nothing renders. */
	const mark = (anchor: string | undefined) => {
		if (active.current === anchor) return;
		active.current = anchor;
		markedTree.current?.removeAttribute("data-active");
		markedTree.current = anchor === undefined ? undefined : measured.current.tree.elements.get(anchor);
		markedTree.current?.setAttribute("data-active", "true");
		linesRef.current?.setActive(anchor);
	};

	const syncFrom = (side: Side) => {
		frame.current[side] = undefined;
		const own = column(side);
		const other = column(side === "tree" ? "text" : "tree");
		if (!own || !other) return;
		const positions = measured.current[side].positions;
		const anchor = topAnchor(positions, own.scrollTop);
		mark(anchor);
		if (anchor === undefined) return;
		const mine = positions.find((position) => position.anchor === anchor)!;
		const target = measured.current[side === "tree" ? "text" : "tree"].positions.find((position) => position.anchor === anchor);
		if (!target) return;
		holdLock(side);
		other.scrollTop = Math.max(0, target.top - (mine.top - own.scrollTop));
	};

	const handleScroll = (side: Side) => {
		// An echo of the scrolling this view caused: ignore it, but keep the lock while it lasts.
		if (lock.current && lock.current.side !== side) {
			holdLock(lock.current.side);
			return;
		}
		// One answer per frame, however many events came.
		if (frame.current[side] === undefined) frame.current[side] = requestAnimationFrame(() => syncFrom(side));
	};

	const choose = useCallback((anchor: string) => {
		// A scroll event that is still waiting for its frame must not undo the jump.
		for (const side of ["tree", "text"] as const) {
			if (frame.current[side] !== undefined) cancelAnimationFrame(frame.current[side]!);
			frame.current[side] = undefined;
		}
		mark(anchor);
		const right = textRef.current;
		const target = right && measured.current.text.positions.find((position) => position.anchor === anchor);
		if (!right || !target) return;
		holdLock("tree");
		right.scrollTo({ top: target.top, behavior: "smooth" });
	// `mark` and `holdLock` only use refs.
	}, []);

	const forms = request.flatMap((process) => process.forms);
	return (
		<Box sx={{ height: "100%", minHeight: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
			<Box ref={treeRef} data-testid={ids.jsonTree} onScroll={() => handleScroll("tree")} sx={{ ...columnSx, display: "flex", flexDirection: "column", gap: 1 }}>
				<Tree forms={forms} onChoose={choose} />
			</Box>
			<Box ref={textRef} data-testid={ids.jsonText} onScroll={() => handleScroll("text")} sx={columnSx}>
				<JsonLines ref={linesRef} lines={lines} />
			</Box>
		</Box>
	);
}
