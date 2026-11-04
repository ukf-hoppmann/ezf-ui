import { useDraggable } from "@dnd-kit/core";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import NoteAddOutlinedIcon from "@mui/icons-material/NoteAddOutlined";
import { Box, ButtonBase, Collapse, Divider, Tooltip, Typography } from "@mui/material";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { FieldType } from "../process-manager";
import type { DragData } from "./dnd/dragData";
import { EditorPanel } from "./EditorPanel";
import { fieldTypeGroups, fieldTypeIcons } from "./fieldTypes";
import { newField, newForm } from "./model/createTemplate";
import { activeFields, findForm } from "./model/query";
import { processBuilderTestIds } from "./testIds";
import { useFieldSelection } from "./useFieldSelection";
import { useFormSelection } from "./useFormSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/** One building block: a click adds it, a drag places it. The handle only shows while the pointer is on the row. */
function Block({
	id,
	testId,
	data,
	icon: Icon,
	label,
	disabled = false,
	onAdd,
}: {
	id: string;
	testId: string;
	data: DragData;
	icon: ComponentType<{ fontSize?: "small" }>;
	label: string;
	disabled?: boolean;
	onAdd(): void;
}) {
	const { t } = useTranslation("process-builder");
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id, data, disabled });
	// A drag that ends over the block itself must not count as a click.
	const dragged = useRef(false);
	useEffect(() => {
		if (isDragging) dragged.current = true;
	}, [isDragging]);
	return (
		<ButtonBase
			ref={setNodeRef}
			disabled={disabled}
			data-testid={testId}
			onClick={() => {
				if (dragged.current) {
					dragged.current = false;
					return;
				}
				onAdd();
			}}
			{...attributes}
			{...listeners}
			sx={{
				display: "flex",
				justifyContent: "flex-start",
				gap: 1,
				width: "100%",
				pl: 0.5,
				pr: 1,
				py: 0.5,
				borderRadius: 1,
				textAlign: "left",
				cursor: disabled ? "default" : "grab",
				touchAction: "none",
				opacity: isDragging || disabled ? 0.5 : 1,
				"& .block-handle": { visibility: "hidden", color: "text.secondary" },
				"&:hover:not(.Mui-disabled), &:focus-visible": { bgcolor: "action.hover" },
				"&:hover .block-handle, &:focus-visible .block-handle": { visibility: "visible" },
			}}
		>
			<DragIndicatorIcon className="block-handle" fontSize="small" titleAccess={t("add.handle")} />
			<Icon fontSize="small" />
			<Typography variant="body2" component="span">
				{label}
			</Typography>
		</ButtonBase>
	);
}

/** A group of the list with an arrow: it collapses, its content is indented. */
function Group({ title, children }: { title: string; children: ReactNode }) {
	const { t } = useTranslation("process-builder");
	const [open, setOpen] = useState(true);
	return (
		<Box>
			<ButtonBase
				onClick={() => setOpen(!open)}
				aria-expanded={open}
				title={t("add.collapse")}
				sx={{ display: "flex", justifyContent: "flex-start", gap: 0.5, width: "100%", py: 0.5, borderRadius: 1 }}
			>
				<ExpandMoreIcon fontSize="small" sx={{ transform: open ? undefined : "rotate(-90deg)", transition: "transform 0.15s" }} />
				<Typography variant="subtitle2" component="span">
					{title}
				</Typography>
			</ButtonBase>
			<Collapse in={open}>
				<Box sx={{ pl: 2.5 }}>{children}</Box>
			</Collapse>
		</Box>
	);
}

/**
 * „Hinzufügen“, under „Aufbau“ on the left: the building blocks for new forms
 * and fields (spec TASK-099, section 4). „Formular“ stands alone in its group
 * above a line: a click adds a main form at the end and chooses it; dragged it
 * becomes a main form on a line of the tree and a subform field in the list.
 * The field types are added behind the chosen field of the shown form (at the
 * end without one) and chosen, or dragged to a row, the end of a list, or a
 * form of the tree. The drop itself is handled by `BuilderDnd`.
 */
export function AddPanel() {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const { selectedId: formId, select: selectForm } = useFormSelection();
	const { selectedId: fieldId, select: selectField } = useFieldSelection();
	const form = formId === undefined ? undefined : findForm(template, formId);

	const addForm = () => {
		const created = newForm();
		actions.addMainForm(created);
		selectForm(created.form_id);
	};
	const addField = (type: FieldType) => {
		if (!form) return;
		const created = newField(type);
		const at = fieldId === undefined ? undefined : activeFields(form).findIndex((candidate) => candidate.field_id === fieldId) + 1;
		actions.insertField(form.form_id, created, at);
		selectField(created.field_id);
	};

	return (
		<EditorPanel title={t("add.title")} testId={processBuilderTestIds.addPanel}>
			<Group title={t("add.forms")}>
				<Tooltip title={t("add.formHint")} placement="right" enterDelay={600}>
					<span style={{ display: "block" }}>
						<Block id="add.form" testId={processBuilderTestIds.addItem("form")} data={{ kind: "newForm" }} icon={NoteAddOutlinedIcon} label={t("add.form")} onAdd={addForm} />
					</span>
				</Tooltip>
			</Group>
			<Divider sx={{ my: 1 }} />
			<Group title={t("add.fields")}>
				{form === undefined && (
					<Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
						{t("add.noForm")}
					</Typography>
				)}
				{fieldTypeGroups.map((group) => (
					<Box key={group.id} sx={{ mb: 0.5 }}>
						<Typography variant="caption" color="text.secondary" sx={{ display: "block", py: 0.25 }}>
							{t(`add.group.${group.id}`)}
						</Typography>
						{group.types.map((type) => (
							<Block
								key={type}
								id={`add.${type}`}
								testId={processBuilderTestIds.addItem(type)}
								data={{ kind: "newField", fieldType: type }}
								icon={fieldTypeIcons[type]}
								label={t(`fieldType.${type}`)}
								disabled={form === undefined}
								onAdd={() => addField(type)}
							/>
						))}
					</Box>
				))}
			</Group>
		</EditorPanel>
	);
}
