import { checkActions } from "./actions";
import type { ConfirmWithBodyRequest, ConfirmWithBodyResult, Modals, PendingModal } from "./types";

/**
 * Creates an independent dialog queue. The core uses one instance (`modals`);
 * tests create their own. It is not bound to React: anything can enqueue
 * dialogs, the display (`ModalHost`) shows the front one.
 */
export function createModals(): Modals {
	const queue: PendingModal[] = [];
	const listeners = new Set<() => void>();
	let nextId = 1;

	const notify = () => listeners.forEach((listener) => listener());

	/** Adds a request; `settle` runs at most once, then the next one moves up. */
	function enqueue<R>(build: (settle: (result: R) => void, id: number) => PendingModal): Promise<R> {
		return new Promise<R>((resolve) => {
			let settled = false;
			const settle = (result: R) => {
				if (settled) return;
				settled = true;
				queue.splice(queue.indexOf(pending), 1);
				resolve(result);
				notify();
			};
			const pending = build(settle, nextId++);
			queue.push(pending);
			notify();
		});
	}

	/**
	 * Rejects an invalid button list: the caller gets the error, and the same
	 * error goes on as an unhandled rejection, so that the central error
	 * reporting logs it once (dialogs do not know the logging).
	 */
	function rejectInvalid<R>(actions: Parameters<typeof checkActions>[0]): Promise<R> | undefined {
		try {
			checkActions(actions);
		} catch (error) {
			void Promise.reject(error);
			return Promise.reject(error);
		}
		return undefined;
	}

	return {
		alert: (request) =>
			enqueue<void>((settle, id) => ({
				id,
				kind: "alert",
				request,
				close: () => settle(),
			})),

		confirm: (request) =>
			rejectInvalid<boolean>(request.actions) ??
			enqueue<boolean>((settle, id) => ({
				id,
				kind: "confirm",
				request,
				answer: settle,
			})),

		confirmWithBody: <T>(request: ConfirmWithBodyRequest<T>) =>
			rejectInvalid<ConfirmWithBodyResult<T>>(request.actions) ??
			enqueue<ConfirmWithBodyResult<T>>((settle, id) => ({
				id,
				kind: "confirmWithBody",
				request: request as ConfirmWithBodyRequest<unknown>,
				answer: (confirmed, data, action) =>
					settle(action === undefined ? { confirmed, data: data as T } : { confirmed, data: data as T, action }),
			})),

		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		getSnapshot: () => queue[0],
	};
}
