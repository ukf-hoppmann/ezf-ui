import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Box, ButtonBase, Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";

/** The head of a paper that opens and closes: its content is shown only while `expanded`. */
export interface PanelAccordion {
	expanded: boolean;
	onToggle(): void;
	/** The test id of the head. */
	testId: string;
	/** The name of the head for screen readers; without it the title is the name. */
	label?: string;
}

/**
 * One component of the editor page in a paper of its own, so that it stands
 * out and groups like in the old editor: a raised surface without a frame, an
 * optional heading above the content. It fills the height of its column; the
 * heading and the optional `header` stay in place, and the content scrolls
 * inside the paper when it is too high. With `grow` off the paper is only as
 * high as its content. With `accordion` the heading is a head that opens and
 * closes the paper (arrow, `aria-expanded`): closed, the paper is only as high
 * as its head and does not show its content; open, it shares the height of
 * the column equally with the other open papers (basis 0, so that the content
 * does not decide). `minHeight` keeps a filling paper usable in a small window.
 * A paper never holds another paper.
 */
export function EditorPanel({
	title,
	header,
	testId,
	grow = true,
	minHeight = 0,
	accordion,
	children,
}: {
	title?: string;
	header?: ReactNode;
	testId?: string;
	grow?: boolean;
	/** The lowest height (px) of the paper while it fills the column; a smaller column scrolls the page instead of squeezing the paper. */
	minHeight?: number;
	accordion?: PanelAccordion;
	children: ReactNode;
}) {
	const open = accordion?.expanded ?? true;
	const fills = accordion ? accordion.expanded : grow;
	return (
		<Paper sx={{ p: 2, flexGrow: fills ? 1 : 0, flexShrink: fills ? 1 : 0, flexBasis: accordion && fills ? 0 : "auto", minHeight: fills ? minHeight : 0, display: "flex", flexDirection: "column" }} data-testid={testId}>
			{accordion && title ? (
				<ButtonBase
					onClick={accordion.onToggle}
					aria-expanded={accordion.expanded}
					aria-label={accordion.label}
					data-testid={accordion.testId}
					sx={{ display: "flex", justifyContent: "space-between", width: "100%", borderRadius: 1, textAlign: "left", flexShrink: 0 }}
				>
					<Typography variant="subtitle1" component="h2">
						{title}
					</Typography>
					{accordion.expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
				</ButtonBase>
			) : (
				title && (
					<Typography variant="subtitle1" component="h2" sx={{ mb: 1, flexShrink: 0 }}>
						{title}
					</Typography>
				)
			)}
			{header && <Box sx={{ flexShrink: 0 }}>{header}</Box>}
			{open && <Box sx={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", ...(accordion ? { pt: 1 } : {}) }}>{children}</Box>}
		</Paper>
	);
}
