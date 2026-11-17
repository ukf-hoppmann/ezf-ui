import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { Box, Chip, IconButton, List, ListItemButton, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useInsertMark } from "../dnd/dropMark";
import { SortableItem } from "../dnd/SortableItem";
import { fieldTypeIcons } from "../model/fieldTypes";
import { HintTooltip } from "../editor/HintTooltip";
import { fieldBadges } from "../model/fieldInfo";
import type { TemplateField } from "../model/types";
import { processBuilderTestIds } from "../testIds";

export interface FieldListProps {
	/** The form the fields belong to (carried by a drag). */
	formId: string;
	/** The active fields in their order. */
	fields: readonly TemplateField[];
	selectedId: string | undefined;
	/** Fields to mark as wrong, by id. */
	marked: ReadonlySet<string>;
	onSelect(fieldId: string): void;
	/** The icon in a row was clicked: remove the field (no question). */
	onRemove(fieldId: string): void;
}

const removeClass = "field-row-remove";

/**
 * The list of the fields of a form: one row each with the type, the label, and
 * short infos about the settings (required, unique, single entry) and an icon
 * „Feld entfernen“ (it shows while the pointer is over the row, on the chosen
 * row, and with the focus in the row; its place is always kept, so that the
 * row does not jump). The chosen
 * row and rows with problems are marked. The rows can be sorted by their
 * handle (inside the `BuilderDnd` of the page); the list does not change the
 * order itself. It knows nothing of the draft.
 */
/**
 * The place where a field type of the palette is dropped to put it last: the
 * space behind the last row, or the whole list while the form has no field.
 */
function ListEnd({ formId, as, children }: { formId: string; as: "li" | "div"; children?: ReactNode }) {
	const { setNodeRef, isOver } = useDroppable({ id: `${formId}.list-end`, data: { kind: "fieldList", formId } });
	const mark = useInsertMark(isOver, { kind: "fieldList", formId });
	return (
		<Box
			component={as}
			ref={setNodeRef}
			aria-hidden={children ? undefined : true}
			data-testid={processBuilderTestIds.fieldListEnd}
			sx={{ minHeight: 32, borderRadius: 1, ...(mark ? { outline: "2px dashed", outlineColor: "primary.main", outlineOffset: -2 } : {}) }}
		>
			{children}
		</Box>
	);
}

export function FieldList({ formId, fields, selectedId, marked, onSelect, onRemove }: FieldListProps) {
	const { t } = useTranslation("process-builder");
	if (fields.length === 0) {
		return (
			<ListEnd formId={formId} as="div">
				<Typography color="text.secondary" data-testid={processBuilderTestIds.noFieldsNotice} sx={{ py: 1 }}>
					{t("fields.none")}
				</Typography>
			</ListEnd>
		);
	}
	return (
		<SortableContext items={fields.map((field) => field.field_id)} strategy={verticalListSortingStrategy}>
			<List dense disablePadding role="listbox" data-testid={processBuilderTestIds.fieldList}>
				{fields.map((field) => {
					const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
					const problem = marked.has(field.field_id);
					const unnamed = field.field_label.trim() === "";
					return (
						<SortableItem
							key={field.field_id}
							id={field.field_id}
							data={{
								kind: "field",
								fieldId: field.field_id,
								formId,
							}}
						>
							{({ handle, ref, style, insertMark }) => (
								<Box
									ref={ref}
									style={style}
									sx={{
										display: "flex",
										alignItems: "center",
										[`& .${removeClass}`]: { opacity: field.field_id === selectedId ? 1 : 0 },
										[`&:hover .${removeClass}, &:focus-within .${removeClass}, & .${removeClass}:focus-visible`]: { opacity: 1 },
										...(insertMark ? { boxShadow: (theme) => `0 -2px 0 ${theme.palette.primary.main}` } : {}),
									}}
								>
									{handle}
									<ListItemButton
										role="option"
										selected={field.field_id === selectedId}
										aria-selected={field.field_id === selectedId}
										onClick={() => onSelect(field.field_id)}
										data-testid={processBuilderTestIds.fieldRow(field.field_id)}
										data-problem={String(problem)}
										sx={{
											gap: 1,
											borderRadius: 1,
											minWidth: 0,
										}}
									>
										{Icon && <Icon fontSize="small" />}
										<Typography
											variant="body2"
											noWrap
											sx={{
												flexGrow: 1,
												color: problem ? "error.main" : undefined,
												fontStyle: unnamed ? "italic" : undefined,
											}}
										>
											{unnamed ? t("fields.unnamed") : field.field_label}
										</Typography>
										<Box sx={{ display: "flex", gap: 0.5 }}>
											{fieldBadges(field).map((badge) => (
												<Chip
													key={badge}
													size="small"
													variant="outlined"
													label={t(`fields.badge.${badge}`)}
													data-testid={processBuilderTestIds.fieldBadge(field.field_id, badge)}
												/>
											))}
										</Box>
									</ListItemButton>
									<HintTooltip title={t("field.remove")} placement="left">
										<IconButton
											size="small"
											className={removeClass}
											aria-label={t("field.remove")}
											onClick={() => onRemove(field.field_id)}
											data-testid={processBuilderTestIds.fieldRemoveButton(field.field_id)}
											sx={{ p: 0.25, flexShrink: 0 }}
										>
											<DeleteOutlinedIcon sx={{ fontSize: 18 }} />
										</IconButton>
									</HintTooltip>
								</Box>
							)}
						</SortableItem>
					);
				})}
				<ListEnd formId={formId} as="li" />
			</List>
		</SortableContext>
	);
}
