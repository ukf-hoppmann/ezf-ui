import { Box } from "@mui/material";
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { processManagerTestIds } from "../testIds";

export interface TreeResizeHandleProps {
	/** The fixed width the user gave the tree in pixels; undefined while the tree sizes itself to its content. */
	width: number | undefined;
	minWidth: number;
	/** What the tree measures right now, read when the user starts to change it. */
	getWidth(): number;
	/** The most the tree may be, read when it is used: it depends on the page. */
	getMaxWidth(): number;
	onChange(width: number): void;
	/** The tree sizes itself to its content again. */
	onReset(): void;
}

/** How far an arrow key moves the bar. */
const keyStep = 16;

/**
 * The bar between the tree and the form: dragging it with the pointer, or
 * pressing the arrow keys while it has the focus, gives the tree a fixed width,
 * starting from the width it has; a double click lets it size itself again.
 */
export function TreeResizeHandle({ width, minWidth, getWidth, getMaxWidth, onChange, onReset }: TreeResizeHandleProps) {
	const { t } = useTranslation("process-manager");
	const drag = useRef<{ startX: number; startWidth: number }>(undefined);
	const clamp = (value: number) => Math.max(minWidth, Math.min(getMaxWidth(), Math.round(value)));
	const current = () => width ?? getWidth();

	const onPointerDown = (event: PointerEvent<HTMLElement>) => {
		drag.current = { startX: event.clientX, startWidth: current() };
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
		onChange(clamp(current() + (event.key === "ArrowRight" ? keyStep : -keyStep)));
	};

	return (
		<Box
			role="separator"
			aria-orientation="vertical"
			aria-label={t("tree.resize")}
			aria-valuenow={width}
			aria-valuemin={minWidth}
			tabIndex={0}
			data-testid={processManagerTestIds.treeResizeHandle}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerEnd}
			onPointerCancel={onPointerEnd}
			onKeyDown={onKeyDown}
			onDoubleClick={onReset}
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
