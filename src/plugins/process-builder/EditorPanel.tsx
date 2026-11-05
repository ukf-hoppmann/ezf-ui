import { Box, Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";

/**
 * One component of the editor page in a paper of its own, so that it stands
 * out and groups like in the old editor: a raised surface without a frame, an
 * optional heading above the content. It fills the height of its column; the
 * heading and the optional `header` stay in place, and the content scrolls
 * inside the paper when it is too high. With `grow` off the paper is only as
 * high as its content (a paper that can be folded). A paper never holds another paper.
 */
export function EditorPanel({ title, header, testId, grow = true, children }: { title?: string; header?: ReactNode; testId?: string; grow?: boolean; children: ReactNode }) {
	return (
		<Paper sx={{ p: 2, flexGrow: grow ? 1 : 0, minHeight: 0, display: "flex", flexDirection: "column" }} data-testid={testId}>
			{title && (
				<Typography variant="subtitle1" component="h2" sx={{ mb: 1, flexShrink: 0 }}>
					{title}
				</Typography>
			)}
			{header && <Box sx={{ flexShrink: 0 }}>{header}</Box>}
			<Box sx={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>{children}</Box>
		</Paper>
	);
}
