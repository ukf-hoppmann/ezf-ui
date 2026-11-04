import { Box, type SxProps, type Theme } from "@mui/material";
import type { ElementType, ReactNode, Ref } from "react";
import { TreeRowText } from "./TreeRowText";
import { treeIconClass } from "./treeStyle";

export interface TreeRowProps {
	/** The icon of the row. */
	icon: ElementType;
	text: string;
	/** Style of the text. */
	textSx?: SxProps<Theme>;
	/** Color of the icon; by default `text.secondary`. */
	iconColor?: string;
	/** `data-testid` of the full name laid over a cut-off text. */
	expandedTestId?: string;
	/** Props for the icon (for example a `data-testid`). */
	iconProps?: Record<string, string>;
	/** Shown before the icon (for example a drag handle). */
	left?: ReactNode;
	/** Shown at the right edge (for example a mark or a count); the caller sets `ml: "auto"`. */
	right?: ReactNode;
	/** Ref of the row element. */
	rowRef?: Ref<HTMLElement>;
}

/** The label of a row of a tree: optional element on the left, icon, text, optional element on the right. */
export function TreeRow({ icon: Icon, text, textSx, iconColor, expandedTestId, iconProps, left, right, rowRef }: TreeRowProps) {
	return (
		<Box ref={rowRef} sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
			{left}
			{/* An own color stays also in the chosen row; without one the icon follows the row. */}
			<Icon className={iconColor ? undefined : treeIconClass} {...iconProps} sx={{ fontSize: 18, color: iconColor ?? "text.secondary", flexShrink: 0 }} />
			<TreeRowText text={text} sx={textSx} expandedTestId={expandedTestId} />
			{right}
		</Box>
	);
}
