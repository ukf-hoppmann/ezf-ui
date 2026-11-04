import { Tooltip, type TooltipProps } from "@mui/material";
import { cloneElement, useState, type ReactElement } from "react";

/**
 * A hover text for an element of the builder. It comes after a short delay,
 * does not take the pointer (`disableInteractive`), and goes away at once when
 * the element is pressed, so that it never covers what the press opened (the
 * list of „Öffnen“, for example, which one could neither read nor click).
 */
export function HintTooltip({
	title,
	placement,
	children,
}: {
	title: string;
	placement?: TooltipProps["placement"];
	children: ReactElement<{ onPointerDown?: (event: unknown) => void }>;
}) {
	const [open, setOpen] = useState(false);
	const child = cloneElement(children, {
		onPointerDown: (event: unknown) => {
			setOpen(false);
			children.props.onPointerDown?.(event);
		},
	});
	return (
		<Tooltip
			title={title}
			placement={placement}
			open={open}
			onOpen={() => setOpen(true)}
			onClose={() => setOpen(false)}
			enterDelay={700}
			enterNextDelay={300}
			disableInteractive
		>
			{child}
		</Tooltip>
	);
}
