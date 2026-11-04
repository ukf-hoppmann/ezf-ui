import { Popper, Typography, type SxProps, type Theme } from "@mui/material";
import { useState } from "react";

export interface TreeRowTextProps {
	text: string;
	/** Style of the text (the same style is used for the full name laid over it). */
	sx?: SxProps<Theme>;
	/** `data-testid` of the full name while it is laid over the row (the owner of the tree defines it). */
	expandedTestId?: string;
}

/**
 * The text of a row of a tree, cut off with „…“ when it does not fit. While
 * the pointer is on it and it is cut, the full text is laid over the text and
 * the rows beside it, also beyond the edge of the panel.
 */
export function TreeRowText({ text, sx, expandedTestId }: TreeRowTextProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [hovered, setHovered] = useState(false);
	const [cut, setCut] = useState(false);

	const onEnter = () => {
		setCut(anchor !== null && anchor.scrollWidth > anchor.clientWidth);
		setHovered(true);
	};

	return (
		<>
			<Typography ref={setAnchor} variant="body2" noWrap sx={sx} onMouseEnter={onEnter} onMouseLeave={() => setHovered(false)}>
				{text}
			</Typography>
			<Popper
				open={hovered && cut}
				anchorEl={anchor}
				placement="bottom-start"
				modifiers={[{ name: "offset", options: { offset: ({ reference }: { reference: { height: number } }) => [-4, -reference.height] } }]}
				sx={{ zIndex: (theme) => theme.zIndex.tooltip, pointerEvents: "none" }}
			>
				<Typography
					variant="body2"
					data-testid={expandedTestId}
					sx={[{ whiteSpace: "nowrap", color: "text.primary", bgcolor: "background.paper", boxShadow: 4, borderRadius: 0.5, pl: 0.5, pr: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}
				>
					{text}
				</Typography>
			</Popper>
		</>
	);
}
