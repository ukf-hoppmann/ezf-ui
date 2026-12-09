import { Box } from "@mui/material";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { JsonLines, type JsonLinesHandle } from "./JsonLines";
import type { JsonLine } from "./model";
import { processBuilderTestIds as ids } from "../testIds";

/** The element to show: a new `request` counter makes the same anchor show again. */
export interface JsonTarget {
	anchor: string;
	request: number;
}

/**
 * The view „JSON“: only the whole JSON, full width, selectable. A target marks
 * the lines of its element and brings them to the top; the mark stays until the next target.
 */
export function JsonTextView({ lines, target }: { lines: JsonLine[]; target?: JsonTarget }): ReactNode {
	const column = useRef<HTMLDivElement>(null);
	const handle = useRef<JsonLinesHandle>(null);
	useLayoutEffect(() => {
		if (!target) return;
		handle.current?.setActive(target.anchor);
		const container = column.current;
		const line = container?.querySelector<HTMLElement>(`[data-anchor="${target.anchor}"]`);
		if (!container || !line) return;
		const top = line.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
		container.scrollTo({ top: Math.max(0, top - 8) });
	}, [target]);
	return (
		<Box ref={column} data-testid={ids.jsonOnly} sx={{ height: "100%", overflow: "auto", boxSizing: "border-box", p: 1, border: 1, borderColor: "divider", borderRadius: 1 }}>
			<JsonLines ref={handle} lines={lines} />
		</Box>
	);
}
