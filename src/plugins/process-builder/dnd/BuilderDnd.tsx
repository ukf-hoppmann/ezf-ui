import {
	closestCenter,
	DndContext,
	DragOverlay,
	useDndContext,
	KeyboardSensor,
	PointerSensor,
	pointerWithin,
	useSensor,
	useSensors,
	type CollisionDetection,
	type DragEndEvent,
	type DroppableContainer,
	type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Chip } from "@mui/material";
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";
import { findField, findForm } from "../model/query";
import type { Template } from "../model/types";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";
import { applyDrop } from "./applyDrop";
import { DropEventsContext, type DropListener } from "./dropEvents";
import { DropFlashContext, dropFlashMs } from "./dropMark";
import { canDrop, dropBlock, isDragData, type DragData } from "./dragData";

/** Whether the droppable is a place the dragged element can be dropped on (`canDrop`): only those count for the target when it is moved with the keyboard. */
const accepts =
	(template: Template, moved: unknown) => (container: DroppableContainer) => {
		const data = container.data.current;
		return (
			isDragData(moved) &&
			isDragData(data) &&
			canDrop(template, moved, data)
		);
	};

/**
 * Like `accepts`, and the places where a conversion is refused (`dropBlock`): the pointer finds them, so that the
 * drag label can say why; the drop there does nothing (`applyDrop` asks `canDrop`).
 */
const shows =
	(template: Template, moved: unknown) => (container: DroppableContainer) => {
		const data = container.data.current;
		return (
			accepts(template, moved)(container) ||
			(isDragData(moved) &&
				isDragData(data) &&
				dropBlock(template, moved, data) !== undefined)
		);
	};

/** The place under the pointer, none outside the places that accept the drop or tell why not; with the keyboard, which has no pointer, the nearest one that accepts. */
const collisionFor =
	(template: Template): CollisionDetection =>
	(args) => {
		const droppableContainers = args.droppableContainers.filter(
			(args.pointerCoordinates ? shows : accepts)(
				template,
				args.active.data.current,
			),
		);
		return args.pointerCoordinates
			? pointerWithin({ ...args, droppableContainers })
			: closestCenter({ ...args, droppableContainers });
	};

/**
 * The keyboard moves to the neighbour among the places the dragged element accepts, never to a place it cannot be dropped on.
 * `sortableKeyboardCoordinates` looks up the dragged element among the droppables; one that is only dragged, not sorted
 * (a subform node), has none, so it gets an empty stand-in.
 */
const keyboardFor =
	(template: Template): KeyboardCoordinateGetter =>
	(event, args) => {
		const droppableContainers = args.context.droppableContainers;
		const activeId = args.context.active?.id;
		const accepted = accepts(template, args.context.active?.data.current);
		const filtered = {
			get: (id: Parameters<typeof droppableContainers.get>[0]) =>
				droppableContainers.get(id) ??
				(id === activeId
					? ({
							id,
							data: { current: undefined },
						} as unknown as DroppableContainer)
					: undefined),
			getEnabled: () => droppableContainers.getEnabled().filter(accepted),
		};
		return sortableKeyboardCoordinates(event, {
			...args,
			context: {
				...args.context,
				droppableContainers:
					filtered as unknown as typeof droppableContainers,
			},
		});
	};

/**
 * The label that follows the pointer while a building block of „Hinzufügen“ is
 * dragged: for the block „Formular“ what it would become here (main form over
 * the tree line, subform over the list), for a field type its name; likewise for
 * an entry of „Entfernt“ (its name, and what it becomes over a line or a list).
 * Other drags move their own element and get no overlay (it would take the
 * place of the dragged element in the measuring).
 */
function DragLabel() {
	const { t } = useTranslation("process-builder");
	const { template } = useTemplateDraft();
	const { active, over } = useDndContext();
	const moved = active?.data.current;
	const target = over?.data.current;
	let text: string | undefined;
	if (isDragData(moved) && moved.kind === "newForm") {
		text = !isDragData(target)
			? t("add.form")
			: target.kind === "formGap"
				? t("add.newMainForm")
				: t("add.newSubform");
	} else if (isDragData(moved) && moved.kind === "newField") {
		text = t(`fieldType.${moved.fieldType}`);
	} else if (
		isDragData(moved) &&
		(moved.kind === "removedField" || moved.kind === "removedForm")
	) {
		// An entry of „Entfernt“ is dragged out of its paper, so it needs a label of its own; the label also says when it changes its kind.
		const label =
			moved.kind === "removedField"
				? findField(template, moved.fieldId)?.field_label
				: findForm(template, moved.formId)?.form_label;
		const name =
			label === undefined || label.trim() === ""
				? t("tree.unnamed")
				: label;
		const toMainForm =
			moved.kind === "removedField" &&
			isDragData(target) &&
			target.kind === "formGap";
		const toSubform =
			moved.kind === "removedForm" &&
			isDragData(target) &&
			(target.kind === "fieldList" || target.kind === "field");
		text = toMainForm
			? t("removed.dragToMainForm", { name })
			: toSubform
				? t("removed.dragToSubform", { name })
				: name;
	} else if (
		isDragData(moved) &&
		isDragData(target) &&
		(moved.kind === "form" ||
			moved.kind === "subform" ||
			moved.kind === "field")
	) {
		// An active element is dragged by its own paper, so it gets a label only where it changes its kind or is refused for that.
		const label =
			moved.kind === "form"
				? findForm(template, moved.formId)?.form_label
				: findField(template, moved.fieldId)?.field_label;
		const name =
			label === undefined || label.trim() === ""
				? t("tree.unnamed")
				: label;
		const block = dropBlock(template, moved, target);
		if (block !== undefined) text = t(`convert.${block}`, { name });
		else if (canDrop(template, moved, target))
			text =
				moved.kind === "form" &&
				(target.kind === "fieldList" || target.kind === "field")
					? t("removed.dragToSubform", { name })
					: target.kind === "formGap"
						? t("removed.dragToMainForm", { name })
						: undefined;
	}
	if (text === undefined) return null;
	return (
		<DragOverlay dropAnimation={null}>
			<Chip
				label={text}
				color="primary"
				size="small"
				data-testid={processBuilderTestIds.dragLabel}
				sx={{ cursor: "grabbing" }}
			/>
		</DragOverlay>
	);
}

/**
 * The one drag-and-drop system of the editor (spec STORY-018, section 2): it
 * surrounds the tree and the editor, so that everything the user can drag lives
 * in one context. A drop only hands the two elements to `applyDrop`, which calls
 * the model; there is no logic of its own here. Dragging starts at a handle
 * only, after a short distance; with the keyboard, Enter picks up, the arrow
 * keys move, Enter drops, and Escape cancels.
 */
export function BuilderDnd({ children }: { children: ReactNode }) {
	const { t } = useTranslation("process-builder");
	const { template, update } = useTemplateDraft();
	const collisionDetection = useMemo(
		() => collisionFor(template),
		[template],
	);
	// The sensors must stay the same while a drag runs, so the keyboard reads the template through a ref.
	const templateRef = useRef(template);
	useEffect(() => {
		templateRef.current = template;
	}, [template]);
	const coordinateGetter = useMemo<KeyboardCoordinateGetter>(
		() => (event, args) => keyboardFor(templateRef.current)(event, args),
		[],
	);
	const pointerOptions = useMemo(
		() => ({ activationConstraint: { distance: 5 } }),
		[],
	);
	const keyboardOptions = useMemo(
		() => ({ coordinateGetter }),
		[coordinateGetter],
	);
	const sensors = useSensors(
		useSensor(PointerSensor, pointerOptions),
		useSensor(KeyboardSensor, keyboardOptions),
	);

	// The form of the tree that took a drop is marked for a moment, so that the user sees where a field that left the list went.
	const [flashed, setFlashed] = useState<string | undefined>(undefined);
	const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
		undefined,
	);
	useEffect(() => () => clearTimeout(flashTimer.current), []);
	const flash = useCallback((formId: string | undefined) => {
		clearTimeout(flashTimer.current);
		setFlashed(formId);
		if (formId !== undefined)
			flashTimer.current = setTimeout(
				() => setFlashed(undefined),
				dropFlashMs,
			);
	}, []);

	const listeners = useRef(new Set<DropListener>());
	// What the end of a drag does, also for a drop that was not dragged (a menu): it reads the template through the ref, so it stays the same function.
	const drop = useCallback(
		(moved: DragData, target: DragData) => {
			const result = applyDrop(templateRef.current, moved, target);
			if (result.template === templateRef.current) return;
			update(() => result.template);
			flash(result.flashFormId);
			for (const listener of listeners.current) listener(result);
		},
		[update, flash],
	);
	const events = useMemo(
		() => ({
			subscribe: (listener: DropListener) => {
				listeners.current.add(listener);
				return () => void listeners.current.delete(listener);
			},
			drop,
		}),
		[drop],
	);

	const handleDragEnd = ({ active, over }: DragEndEvent) => {
		const moved = active.data.current;
		const target = over?.data.current;
		if (!isDragData(moved) || !isDragData(target)) return;
		drop(moved, target);
	};

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={collisionDetection}
			onDragEnd={handleDragEnd}
			accessibility={{
				screenReaderInstructions: { draggable: t("drag.instructions") },
				announcements: {
					onDragStart: () => t("drag.start"),
					onDragOver: () => t("drag.over"),
					onDragEnd: () => t("drag.end"),
					onDragCancel: () => t("drag.cancel"),
				},
			}}
		>
			<DropEventsContext.Provider value={events}>
				<DropFlashContext.Provider value={flashed}>
					{children}
					<DragLabel />
				</DropFlashContext.Provider>
			</DropEventsContext.Provider>
		</DndContext>
	);
}
