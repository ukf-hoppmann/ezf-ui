import { Box, useTheme, type Theme } from "@mui/material";
import { memo } from "react";
import type { JsonLine, JsonTokenKind } from "./model";

/** The theme color of each kind of token (light and dark readable, because they are theme colors). */
const tokenColor: Record<JsonTokenKind, (theme: Theme) => string> = {
	key: (theme) => theme.palette.primary.main,
	string: (theme) => theme.palette.success.main,
	number: (theme) => theme.palette.warning.main,
	boolean: (theme) => theme.palette.secondary.main,
	null: (theme) => theme.palette.secondary.main,
	punct: (theme) => theme.palette.text.secondary,
};

/**
 * JSON lines in monospace, colored by the kind of token and selectable as text.
 * The lines of the object with `activeAnchor` (from its opening to its closing
 * line) are marked. Each line that opens a form or field carries `data-anchor`;
 * `lineRef` gets those elements (and `null` when they go away).
 */
export const JsonLines = memo(function JsonLines({ lines, activeAnchor, lineRef }: { lines: JsonLine[]; activeAnchor?: string; lineRef?: (anchor: string, element: HTMLElement | null) => void }) {
	const theme = useTheme();
	const first = activeAnchor === undefined ? -1 : lines.findIndex((line) => line.anchor === activeAnchor);
	const last = first < 0 ? -1 : (lines[first].end ?? first);
	return (
		<Box component="pre" sx={{ m: 0, fontFamily: "monospace", fontSize: "0.8125rem", lineHeight: 1.5, userSelect: "text", whiteSpace: "pre" }}>
			{lines.map((line, index) => (
				<Box
					key={index}
					component="div"
					data-line=""
					data-anchor={line.anchor}
					data-active={index >= first && index <= last ? "true" : undefined}
					ref={line.anchor && lineRef ? (element: HTMLElement | null) => lineRef(line.anchor!, element) : undefined}
					sx={index >= first && index <= last ? { bgcolor: "action.selected" } : undefined}
				>
					{"  ".repeat(line.indent)}
					{line.tokens.map((token, position) => (
						<span key={position} style={{ color: tokenColor[token.kind](theme) }}>
							{token.text}
						</span>
					))}
				</Box>
			))}
		</Box>
	);
});
