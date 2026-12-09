import { coreTestIds } from "../testIds";
import type { Text } from "./text";
import type { ModalAction } from "./types";

/** A button with all defaults filled in. */
export type ResolvedAction<T> = Required<
	Pick<ModalAction<T>, "id" | "label" | "variant" | "side" | "closes" | "confirmed">
> &
	Pick<ModalAction<T>, "onClick"> & { testId: string };

/**
 * Checks a list of buttons: it must not be empty, at least one button must
 * close, and the ids must be unique. `undefined` (the standard buttons) is valid.
 */
export function checkActions(actions: readonly ModalAction<never>[] | undefined): void {
	if (actions === undefined) return;
	if (actions.length === 0) throw new Error("Modal actions: the list is empty.");
	if (!actions.some((action) => action.closes !== false)) {
		throw new Error("Modal actions: at least one button must close the dialog.");
	}
	const seen = new Set<string>();
	for (const { id } of actions) {
		if (seen.has(id)) throw new Error(`Modal actions: duplicate id "${id}".`);
		seen.add(id);
	}
}

/** The buttons to show: the given ones with defaults, or "Cancel" and "Confirm". */
export function resolveActions<T>(request: {
	actions?: ModalAction<T>[];
	confirmText?: Text;
	cancelText?: Text;
}): ResolvedAction<T>[] {
	if (request.actions) {
		return request.actions.map((action) => ({
			id: action.id,
			label: action.label,
			variant: action.variant ?? "text",
			side: action.side ?? "end",
			closes: action.closes ?? true,
			confirmed: action.confirmed ?? false,
			onClick: action.onClick,
			testId: coreTestIds.modalAction(action.id),
		}));
	}
	return [
		{
			id: "cancel",
			label: request.cancelText ?? { key: "modals.cancel" },
			variant: "text",
			side: "start",
			closes: true,
			confirmed: false,
			testId: coreTestIds.modalCancel,
		},
		{
			id: "confirm",
			label: request.confirmText ?? { key: "modals.confirm" },
			variant: "contained",
			side: "end",
			closes: true,
			confirmed: true,
			testId: coreTestIds.modalConfirm,
		},
	];
}
