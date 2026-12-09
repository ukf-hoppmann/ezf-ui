import { Box, Chip, Typography } from "@mui/material";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { fieldTypeIcons } from "../model/fieldTypes";
import type { RequestField, RequestForm, TemplateRequest } from "../model/wire";
import { processBuilderTestIds as ids } from "../testIds";
import { JsonLines } from "./JsonLines";
import { anchorOf, type JsonLine } from "./model";
import { topAnchor, type AnchorPosition } from "./scrollSync";

type Side = "tree" | "text";

/** How long a column stays quiet after the other one made it scroll. */
const lockMs = 100;

const columnSx = { minWidth: 0, height: "100%", overflow: "auto", boxSizing: "border-box", p: 1, border: 1, borderColor: "divider", borderRadius: 1 } as const;

/** The anchored elements of a column with the distance of their upper edge from the top of its content. */
function measure(column: HTMLElement): AnchorPosition[] {
	const base = column.getBoundingClientRect().top - column.scrollTop;
	return [...column.querySelectorAll<HTMLElement>("[data-anchor]")].map((element) => ({ anchor: element.dataset.anchor!, top: element.getBoundingClientRect().top - base }));
}

interface TreeProps {
	active: string | undefined;
	onChoose(anchor: string): void;
}

function FieldNode({ field, active, onChoose }: TreeProps & { field: RequestField }) {
	const anchor = anchorOf.field(field.field_id);
	const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
	const removed = field.active === false;
	return (
		<Box
			data-anchor={anchor}
			data-testid={ids.jsonCard(anchor)}
			data-active={active === anchor ? "true" : undefined}
			data-removed={removed ? "true" : undefined}
			onClick={(event) => {
				event.stopPropagation();
				onChoose(anchor);
			}}
			sx={{ cursor: "pointer", border: 1, borderColor: "divider", borderStyle: removed ? "dashed" : "solid", borderRadius: 1, p: 0.75, opacity: removed ? 0.55 : 1, bgcolor: active === anchor ? "action.selected" : undefined }}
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
				<FormNode key={child.form_id} form={child} active={active} onChoose={onChoose} sub />
			))}
		</Box>
	);
}

function FormNode({ form, active, onChoose, sub }: TreeProps & { form: RequestForm; sub?: boolean }) {
	const anchor = anchorOf.form(form.form_id);
	const removed = form.active === false;
	return (
		<Box
			data-anchor={anchor}
			data-testid={ids.jsonCard(anchor)}
			data-active={active === anchor ? "true" : undefined}
			data-removed={removed ? "true" : undefined}
			onClick={(event) => {
				event.stopPropagation();
				onChoose(anchor);
			}}
			sx={{ cursor: "pointer", mt: sub ? 0.75 : 0, ml: sub ? 2 : 0, p: 0.75, borderLeft: 4, borderColor: sub ? "warning.main" : "primary.main", border: removed ? "1px dashed" : undefined, ...(removed ? { borderColor: "divider" } : {}), opacity: removed ? 0.55 : 1, bgcolor: active === anchor ? "action.selected" : "action.hover", borderRadius: 1 }}
		>
			<Typography variant="subtitle2">{form.form_label}</Typography>
			<Typography variant="caption" noWrap component="div" title={form.form_name} sx={{ fontFamily: "monospace", color: "text.secondary" }}>
				{form.form_name}
			</Typography>
			<Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 0.5 }}>
				{form.form_fields.map((field) => (
					<FieldNode key={field.field_id} field={field} active={active} onChoose={onChoose} />
				))}
			</Box>
		</Box>
	);
}

/**
 * The view „Baum + JSON“: the structure on the left, the whole JSON on the
 * right, each column with its own scroll. Scrolling one brings the same
 * element in the other to the same place, the top element is marked in both,
 * and a click on a card on the left jumps there on the right.
 */
export function JsonSplitView({ request, lines }: { request: TemplateRequest; lines: JsonLine[] }): ReactNode {
	const treeRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState<string | undefined>();
	// The column that made the other one scroll; scroll events of the other one are not answered.
	const lock = useRef<{ side: Side; timer: ReturnType<typeof setTimeout> } | undefined>(undefined);
	useEffect(() => () => clearTimeout(lock.current?.timer), []);

	const column = (side: Side) => (side === "tree" ? treeRef.current : textRef.current);
	const holdLock = (side: Side) => {
		clearTimeout(lock.current?.timer);
		lock.current = { side, timer: setTimeout(() => (lock.current = undefined), lockMs) };
	};

	const handleScroll = (side: Side) => {
		const own = column(side);
		const other = column(side === "tree" ? "text" : "tree");
		if (!own || !other) return;
		// An echo of the scrolling this view caused: ignore it, but keep the lock while it lasts.
		if (lock.current && lock.current.side !== side) {
			holdLock(lock.current.side);
			return;
		}
		const positions = measure(own);
		const anchor = topAnchor(positions, own.scrollTop);
		setActive(anchor);
		if (anchor === undefined) return;
		const mine = positions.find((position) => position.anchor === anchor)!;
		const target = measure(other).find((position) => position.anchor === anchor);
		if (!target) return;
		holdLock(side);
		other.scrollTop = Math.max(0, target.top - (mine.top - own.scrollTop));
	};

	const choose = useCallback((anchor: string) => {
		setActive(anchor);
		const right = textRef.current;
		const target = right && measure(right).find((position) => position.anchor === anchor);
		if (!right || !target) return;
		holdLock("tree");
		right.scrollTo({ top: target.top, behavior: "smooth" });
	}, []);

	const forms = request.flatMap((process) => process.forms);
	return (
		<Box sx={{ height: "100%", minHeight: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
			<Box ref={treeRef} data-testid={ids.jsonTree} onScroll={() => handleScroll("tree")} sx={{ ...columnSx, display: "flex", flexDirection: "column", gap: 1 }}>
				{forms.map((form) => (
					<FormNode key={form.form_id} form={form} active={active} onChoose={choose} />
				))}
			</Box>
			<Box ref={textRef} data-testid={ids.jsonText} onScroll={() => handleScroll("text")} sx={columnSx}>
				<JsonLines lines={lines} activeAnchor={active} />
			</Box>
		</Box>
	);
}
