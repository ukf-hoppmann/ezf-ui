import { Box } from "@mui/material";
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { processManagerTestIds } from "./testIds";

export interface TreeResizeHandleProps {
	/** The width of the tree in pixels. */
	width: number;
	minWidth: number;
	maxWidth: number;
	onChange(width: number): void;
}

/** How far an arrow key moves the bar. */
const keyStep = 16;

/**
 * The bar between the tree and the form: dragging it with the pointer, or
 * pressing the arrow keys while it has the focus, changes the width of the tree.
 */
export function TreeResizeHandle({ width, minWidth, maxWidth, onChange }: TreeResizeHandleProps) {
	const { t } = useTranslation("process-manager");
	const drag = useRef<{ startX: number; startWidth: number }>(undefined);
	const clamp = (value: number) => Math.min(maxWidth, Math.max(minWidth, Math.round(value)));

	const onPointerDown = (event: PointerEvent<HTMLElement>) => {
		drag.current = { startX: event.clientX, startWidth: width };
		event.currentTarget.setPointerCapture?.(event.pointerId);
	};
	const onPointerMove = (event: PointerEvent<HTMLElement>) => {
		if (drag.current) onChange(clamp(drag.current.startWidth + event.clientX - drag.current.startX));
	};
	const onPointerEnd = () => {
		drag.current = undefined;
	};
	const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
		event.preventDefault();
		onChange(clamp(width + (event.key === "ArrowRight" ? keyStep : -keyStep)));
	};

	return (
		<Box
			role="separator"
			aria-orientation="vertical"
			aria-label={t("tree.resize")}
			aria-valuenow={width}
			aria-valuemin={minWidth}
			aria-valuemax={maxWidth}
			tabIndex={0}
			data-testid={processManagerTestIds.treeResizeHandle}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerEnd}
			onPointerCancel={onPointerEnd}
			onKeyDown={onKeyDown}
			sx={{
				flexShrink: 0,
				alignSelf: "stretch",
				width: 24,
				display: "flex",
				justifyContent: "center",
				cursor: "col-resize",
				touchAction: "none",
				outline: "none",
				"& > div": { width: 3, borderRadius: 1.5, bgcolor: "transparent", transition: "background-color 120ms" },
				"&:hover > div, &:focus-visible > div": { bgcolor: "primary.main" },
			}}
		>
			<div />
		</Box>
	);
}
