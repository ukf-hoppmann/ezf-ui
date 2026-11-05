import { Tooltip, type TooltipProps } from "@mui/material";
import { cloneElement, useRef, useState, type ReactElement } from "react";

type Handlers = {
	onPointerDown?: (event: unknown) => void;
	onPointerLeave?: (event: unknown) => void;
	onClick?: (event: unknown) => void;
	onBlur?: (event: unknown) => void;
	onMouseOver?: (event: unknown) => void;
	onFocus?: (event: unknown) => void;
};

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
	// Whether the last pointer or focus event came from the element itself. What a popup inside the element opens (the list of „Öffnen“) hangs under the element in the React tree, so the pointer over that list would bring the text back; the answer is noted while the event is handled, because the text opens later, when the event no longer has its target.
	const fromInside = useRef(true);
	const note = (event: unknown) => {
		const { currentTarget, target } = event as { currentTarget: Node | null; target: unknown };
		fromInside.current = !currentTarget || !(target instanceof Node) || currentTarget.contains(target);
	};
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
		onMouseOver: (event: unknown) => {
			note(event);
			children.props.onMouseOver?.(event);
		},
		onFocus: (event: unknown) => {
			note(event);
			children.props.onFocus?.(event);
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
			onOpen={() => {
				if (fromInside.current) setOpen(true);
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
