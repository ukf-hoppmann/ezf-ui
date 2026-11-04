import { Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";

/**
 * One component of the editor page in a paper of its own, so that it stands
 * out and groups like in the old editor: a plain frame, an optional heading
 * above the content. A paper never holds another paper.
 */
export function EditorPanel({ title, testId, children }: { title?: string; testId?: string; children: ReactNode }) {
	return (
		<Paper variant="outlined" sx={{ p: 2 }} data-testid={testId}>
			{title && (
				<Typography variant="subtitle1" component="h2" sx={{ mb: 1 }}>
					{title}
				</Typography>
			)}
			{children}
		</Paper>
	);
}
