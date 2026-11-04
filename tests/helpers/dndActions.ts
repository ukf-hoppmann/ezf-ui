import { act, fireEvent } from "@testing-library/react";

/** Lets dnd-kit render after an event: the next one reads the state that the last one produced. */
export const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 100))));

/** Picks the element up at its handle with Enter, presses the keys, and drops it with Enter (`drop: false` leaves it in the air). */
export async function keyboardDrag(handle: HTMLElement, keys: readonly string[], drop = true) {
	handle.focus();
	fireEvent.keyDown(handle, { code: "Enter", key: "Enter" });
	for (const key of keys) {
		await settle();
		fireEvent.keyDown(document, { code: key, key });
	}
	await settle();
	if (drop) fireEvent.keyDown(document, { code: "Enter", key: "Enter" });
	await settle();
}

// jsdom has no PointerEvent; dnd-kit reads `isPrimary`, `button`, and the coordinates from it.
class FakePointerEvent extends MouseEvent {
	isPrimary = true;
	pointerId = 1;
}

/** Presses the handle with the mouse, moves through the points, and lets go at the last one (`release: false` keeps holding). */
export async function mouseDrag(handle: HTMLElement, points: readonly (readonly [number, number])[], release = true) {
	const at = ([x, y]: readonly [number, number]) => ({ clientX: x, clientY: y, button: 0, bubbles: true });
	handle.dispatchEvent(new FakePointerEvent("pointerdown", at(points[0]!)));
	await settle();
	for (const point of points.slice(1)) {
		document.dispatchEvent(new FakePointerEvent("pointermove", at(point)));
		await settle();
	}
	if (release) document.dispatchEvent(new FakePointerEvent("pointerup", at(points.at(-1)!)));
	await settle();
}

/** Lets go of a mouse drag that is still held. */
export async function releaseMouse(point: readonly [number, number]) {
	document.dispatchEvent(new FakePointerEvent("pointerup", { clientX: point[0], clientY: point[1], button: 0, bubbles: true } as MouseEventInit));
	await settle();
}
