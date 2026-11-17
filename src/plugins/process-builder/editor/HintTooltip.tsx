import { Tooltip, type TooltipProps } from "@mui/material";
import { cloneElement, useState, type ReactElement } from "react";

type Handlers = {
	onPointerDown?: (event: unknown) => void;
	onPointerLeave?: (event: unknown) => void;
	onClick?: (event: unknown) => void;
	onBlur?: (event: unknown) => void;
};

/**
 * Whether the event comes from a popup (a menu, a dialog): it hangs under the
 * element in the React tree, although it lies elsewhere in the page, so the
 * pointer over the list of „Öffnen“ would bring the text back.
 */
function fromPopup(event: { target: unknown }): boolean {
	return event.target instanceof Element && event.target.closest(".MuiModal-root") !== null;
}

/**
 * A hover text for an element of the builder. It comes after a short delay,
 * does not take the pointer (`disableInteractive`), and stays away from the
 * moment the element is pressed (or clicked from the keyboard) until the pointer has left it (or the focus), so that it never
 * covers what the press opened (the list of „Öffnen“, for example, which one
 * could neither read nor click). A text that was about to appear when the press
 * came is dropped too.
 */
export function HintTooltip({
	title,
	placement,
	children,
}: {
	title: string;
	placement?: TooltipProps["placement"];
	children: ReactElement<Handlers>;
}) {
	const [open, setOpen] = useState(false);
	const [pressed, setPressed] = useState(false);
	const child = cloneElement(children, {
		onPointerDown: (event: unknown) => {
			setPressed(true);
			setOpen(false);
			children.props.onPointerDown?.(event);
		},
		// A key can open the list as well (Enter, Space): the text stays away for a click from the keyboard too, until the focus leaves.
		onClick: (event: unknown) => {
			setPressed(true);
			setOpen(false);
			children.props.onClick?.(event);
		},
		onBlur: (event: unknown) => {
			setPressed(false);
			children.props.onBlur?.(event);
		},
		onPointerLeave: (event: unknown) => {
			setPressed(false);
			setOpen(false);
			children.props.onPointerLeave?.(event);
		},
	});
	return (
		<Tooltip
			title={title}
			placement={placement}
			open={open && !pressed}
			onOpen={(event) => {
				if (!fromPopup(event)) setOpen(true);
			}}
			onClose={() => setOpen(false)}
			enterDelay={700}
			enterNextDelay={300}
			disableInteractive
		>
			{child}
		</Tooltip>
	);
}
