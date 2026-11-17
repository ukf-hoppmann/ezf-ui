import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager/testIds";
import { TreeResizeHandle } from "../../../../../src/plugins/process-manager/tree/TreeResizeHandle";

afterEach(cleanup);

/** `width` is the fixed width, or undefined while the tree sizes itself; `shown` is what the tree measures right now. */
function renderHandle({ width, shown = 320, max = 720 }: { width?: number; shown?: number; max?: number } = {}) {
	const onChange = vi.fn();
	const onReset = vi.fn();
	render(<TreeResizeHandle width={width} minWidth={240} getWidth={() => shown} getMaxWidth={() => max} onChange={onChange} onReset={onReset} />);
	return { onChange, onReset, handle: screen.getByTestId(processManagerTestIds.treeResizeHandle) };
}

describe("TreeResizeHandle", () => {
	it("is a vertical separator that tells its width and the least width", () => {
		const { handle } = renderHandle({ width: 320 });

		expect(handle.getAttribute("role")).toBe("separator");
		expect(handle.getAttribute("aria-orientation")).toBe("vertical");
		expect(handle.getAttribute("aria-valuenow")).toBe("320");
		expect(handle.getAttribute("aria-valuemin")).toBe("240");
	});

	it("tells no width while the tree sizes itself", () => {
		const { handle } = renderHandle();

		expect(handle.getAttribute("aria-valuenow")).toBeNull();
	});

	it("starts from the measured width when the tree sizes itself", () => {
		const { handle, onChange } = renderHandle({ shown: 400 });

		fireEvent.keyDown(handle, { key: "ArrowRight" });
		fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 90, pointerId: 1 });

		expect(onChange).toHaveBeenNthCalledWith(1, 416);
		expect(onChange).toHaveBeenNthCalledWith(2, 390);
	});

	it("goes back to the own width of the tree with a double click", () => {
		const { handle, onReset } = renderHandle({ width: 500 });

		fireEvent.doubleClick(handle);

		expect(onReset).toHaveBeenCalledTimes(1);
	});

	it("widens and narrows the tree with the arrow keys", () => {
		const { handle, onChange } = renderHandle({ width: 320 });

		fireEvent.keyDown(handle, { key: "ArrowRight" });
		fireEvent.keyDown(handle, { key: "ArrowLeft" });

		expect(onChange).toHaveBeenNthCalledWith(1, 336);
		expect(onChange).toHaveBeenNthCalledWith(2, 304);
	});

	it("ignores other keys", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.keyDown(handle, { key: "ArrowUp" });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("follows the pointer while it is dragged, from where the drag started", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.pointerDown(handle, { clientX: 400, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 460, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 380, pointerId: 1 });

		expect(onChange).toHaveBeenNthCalledWith(1, 380);
		expect(onChange).toHaveBeenNthCalledWith(2, 300);
	});

	it("does nothing when the pointer moves without a drag, and after the drag ended", () => {
		const { handle, onChange } = renderHandle();

		fireEvent.pointerMove(handle, { clientX: 500, pointerId: 1 });
		fireEvent.pointerDown(handle, { clientX: 400, pointerId: 1 });
		fireEvent.pointerUp(handle, { pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 500, pointerId: 1 });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("never goes below the least or above the most width, which is read when it is used", () => {
		const { handle, onChange } = renderHandle({ width: 320, max: 600 });

		fireEvent.pointerDown(handle, { clientX: 400, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: 5000, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientX: -5000, pointerId: 1 });

		expect(onChange).toHaveBeenNthCalledWith(1, 600);
		expect(onChange).toHaveBeenNthCalledWith(2, 240);
	});
});
