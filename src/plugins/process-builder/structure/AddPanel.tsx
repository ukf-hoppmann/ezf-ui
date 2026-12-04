import { useDraggable } from "@dnd-kit/core";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import NoteAddOutlinedIcon from "@mui/icons-material/NoteAddOutlined";
import { Box, ButtonBase, Typography } from "@mui/material";
import { useEffect, useRef, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import type { FieldType } from "../../process-manager";
import type { DragData } from "../dnd/dragData";
import { EditorPanel } from "../editor/EditorPanel";
import { HintTooltip } from "../editor/HintTooltip";
import { fieldTypeGroups, fieldTypeIcons } from "../model/fieldTypes";
import { newField, newForm } from "../model/createTemplate";
import { activeFields, findForm } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import { useFieldSelection } from "../selection/useFieldSelection";
import { useFormSelection } from "../selection/useFormSelection";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/** One building block: a click adds it, a drag places it, the hover text says so. The handle only shows while the pointer is on the row. */
function Block({
	id,
	testId,
	data,
	icon: Icon,
	label,
	hint,
	disabled = false,
	onAdd,
}: {
	id: string;
	testId: string;
	data: DragData;
	icon: ComponentType<{ fontSize?: "small" }>;
	label: string;
	/** The hover text that says what a click and a drag do. */
	hint: string;
	disabled?: boolean;
	onAdd(): void;
}) {
	const { t } = useTranslation("process-builder");
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
		id,
		data,
		disabled,
	});
	// A drag that ends over the block itself must not count as a click.
	const dragged = useRef(false);
	useEffect(() => {
		if (isDragging) dragged.current = true;
	}, [isDragging]);
	return (
		<HintTooltip title={hint} placement="right">
			<span style={{ display: "block" }}>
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
						"& .block-handle": {
							visibility: "hidden",
							color: "text.secondary",
						},
						"&:hover:not(.Mui-disabled), &:focus-visible": {
							bgcolor: "action.hover",
						},
						"&:hover .block-handle, &:focus-visible .block-handle":
							{ visibility: "visible" },
					}}
				>
					<DragIndicatorIcon
						className="block-handle"
						fontSize="small"
						titleAccess={t("add.handle")}
					/>
					<Icon fontSize="small" />
					<Typography variant="body2" component="span">
						{label}
					</Typography>
				</ButtonBase>
			</span>
		</HintTooltip>
	);
}

/** A small heading above a group of blocks (no accordion: everything is a building block). */
function Heading({ children }: { children: string }) {
	return (
		<Typography
			variant="caption"
			color="text.secondary"
			sx={{ display: "block", py: 0.25 }}
		>
			{children}
		</Typography>
	);
}

/**
 * „Hinzufügen“, under „Aufbau“ on the left: the building blocks for new forms
 * and fields (spec TASK-099, section 4). „Formular“ stands alone under the
 * heading „Formulare“, the field types under their own headings: a click adds a main form at the end and chooses it; dragged it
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
		const at =
			fieldId === undefined
				? undefined
				: activeFields(form).findIndex(
						(candidate) => candidate.field_id === fieldId,
					) + 1;
		actions.insertField(form.form_id, created, at);
		selectField(created.field_id);
	};

	return (
		<EditorPanel
			title={t("add.title")}
			testId={processBuilderTestIds.addPanel}
		>
			<Box sx={{ mb: 0.5 }}>
				<Heading>{t("add.forms")}</Heading>
				<Block
					id="add.form"
					testId={processBuilderTestIds.addItem("form")}
					data={{ kind: "newForm" }}
					icon={NoteAddOutlinedIcon}
					label={t("add.form")}
					hint={t("add.formHint")}
					onAdd={addForm}
				/>
			</Box>
			{form === undefined && (
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ display: "block", mb: 0.5 }}
				>
					{t("add.noForm")}
				</Typography>
			)}
			{fieldTypeGroups.map((group) => (
				<Box key={group.id} sx={{ mb: 0.5 }}>
					<Heading>{t(`add.group.${group.id}`)}</Heading>
					{group.types.map((type) => (
						<Block
							key={type}
							id={`add.${type}`}
							testId={processBuilderTestIds.addItem(type)}
							data={{ kind: "newField", fieldType: type }}
							icon={fieldTypeIcons[type]}
							label={t(`fieldType.${type}`)}
							hint={t("add.fieldHint")}
							disabled={form === undefined}
							onAdd={() => addField(type)}
						/>
					))}
				</Box>
			))}
		</EditorPanel>
	);
}
