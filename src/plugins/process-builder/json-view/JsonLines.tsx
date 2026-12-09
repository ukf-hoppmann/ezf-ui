import { Box } from "@mui/material";
import { forwardRef, memo, useImperativeHandle, useLayoutEffect, useMemo, useRef } from "react";
import type { JsonLine } from "./model";

/** What the owner of the lines can do without rendering them again. */
export interface JsonLinesHandle {
	/** Marks the lines of the object with this anchor (from its opening to its closing line); `undefined` removes the mark. */
	setActive(anchor: string | undefined): void;
}

/** The class of each kind of token; the colors come from the theme (see `colors`). */
const tokenClass = { key: "k", string: "s", number: "n", boolean: "b", null: "z", punct: "p", note: "m" } as const;

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The lines as one HTML string: one `div` per line (`data-line`, `data-anchor` on
 * lines that open a form or field) and one `span` per token. Built once and put
 * in with one assignment: for thousands of lines that is far cheaper than a React
 * element per token.
 */
function linesToHtml(lines: JsonLine[]): string {
	return lines
		.map((line) => {
			const spans = line.tokens.map((token) => `<span class="${tokenClass[token.kind]}">${escapeHtml(token.text)}</span>`).join("");
			return `<div data-line=""${line.anchor ? ` data-anchor="${escapeHtml(line.anchor)}"` : ""}>${"  ".repeat(line.indent)}${spans}</div>`;
		})
		.join("");
}

/** The theme color of each kind of token (theme colors, so readable in light and dark). */
const colors = {
	"& .k": { color: "primary.main" },
	"& .s": { color: "success.main" },
	"& .n": { color: "warning.main" },
	"& .b, & .z": { color: "secondary.main" },
	"& .p": { color: "text.secondary" },
	"& .m": { color: "text.disabled", fontStyle: "italic" },
	"& [data-active='true']": { bgcolor: "action.selected" },
} as const;

/**
 * JSON lines in monospace, colored by the kind of token and selectable as text.
 * The component never renders again for a mark: `setActive` of its handle
 * changes the attribute `data-active` of the lines directly, so that moving the
 * mark while scrolling costs nothing. Each line that opens a form or field carries `data-anchor`.
 */
export const JsonLines = memo(
	forwardRef<JsonLinesHandle, { lines: JsonLine[] }>(function JsonLines({ lines }, ref) {
		const pre = useRef<HTMLPreElement>(null);
		const html = useMemo(() => linesToHtml(lines), [lines]);
		const ranges = useMemo(() => new Map(lines.flatMap((line, index) => (line.anchor ? [[line.anchor, [index, line.end ?? index] as const] as const] : []))), [lines]);
		const marked = useRef<readonly [number, number] | undefined>(undefined);
		// New content has no mark.
		useLayoutEffect(() => {
			marked.current = undefined;
		}, [html]);
		useImperativeHandle(
			ref,
			() => ({
				setActive(anchor) {
					const element = pre.current;
					if (!element) return;
					const lineAt = (index: number) => element.children[index];
					if (marked.current) for (let index = marked.current[0]; index <= marked.current[1]; index++) lineAt(index)?.removeAttribute("data-active");
					marked.current = anchor === undefined ? undefined : ranges.get(anchor);
					if (marked.current) for (let index = marked.current[0]; index <= marked.current[1]; index++) lineAt(index)?.setAttribute("data-active", "true");
				},
			}),
			[ranges],
		);
		return <Box component="pre" ref={pre} sx={{ m: 0, fontFamily: "monospace", fontSize: "0.8125rem", lineHeight: 1.5, userSelect: "text", whiteSpace: "pre", ...colors }} dangerouslySetInnerHTML={{ __html: html }} />;
	}),
);
