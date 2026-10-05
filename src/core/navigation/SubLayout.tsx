import { Box } from "@mui/material";
import { useMemo, useState, type ReactNode } from "react";
import { coreTestIds } from "../testIds";
import { PageHeaderContext } from "./PageHeaderContext";

interface SubLayoutProps {
	/** The main route asks for a header area (`layout.header`). */
	header: boolean;
	/** The page of the main route. */
	children: ReactNode;
}

/**
 * The layout below the tabs, the same for every main route: a header area if
 * the main route asks for one, and the content. The area exists as soon as the
 * layout does, so the content does not jump while the page is still loading.
 * The page fills the header through `usePageHeader`.
 */
export function SubLayout({ header, children }: SubLayoutProps) {
	const [headerContent, setHeaderContent] = useState<ReactNode>();
	const context = useMemo(() => ({ enabled: header, set: setHeaderContent }), [header]);

	return (
		<PageHeaderContext value={context}>
			{header && (
				<Box data-testid={coreTestIds.pageHeader} sx={{ minHeight: 64 }}>
					{headerContent}
				</Box>
			)}
			<Box data-testid={coreTestIds.content}>{children}</Box>
		</PageHeaderContext>
	);
}
