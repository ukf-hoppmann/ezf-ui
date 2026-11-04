import { Box, Chip, List, ListItemButton, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { fieldTypeIcons } from "./fieldTypes";
import { fieldBadges } from "./model/fieldInfo";
import type { TemplateField } from "./model/types";
import { processBuilderTestIds } from "./testIds";

export interface FieldListProps {
	/** The active fields in their order. */
	fields: readonly TemplateField[];
	selectedId: string | undefined;
	/** Fields to mark as wrong, by id. */
	marked: ReadonlySet<string>;
	onSelect(fieldId: string): void;
}

/**
 * The list of the fields of a form: one row each with the type, the label, and
 * short infos about the settings (required, unique, single entry). The chosen
 * row and rows with problems are marked. It knows nothing of the draft.
 */
export function FieldList({ fields, selectedId, marked, onSelect }: FieldListProps) {
	const { t } = useTranslation("process-builder");
	if (fields.length === 0) {
		return (
			<Typography color="text.secondary" data-testid={processBuilderTestIds.noFieldsNotice} sx={{ py: 1 }}>
				{t("fields.none")}
			</Typography>
		);
	}
	return (
		<List dense disablePadding role="listbox" data-testid={processBuilderTestIds.fieldList}>
			{fields.map((field) => {
				const Icon = fieldTypeIcons[field.field_type as keyof typeof fieldTypeIcons];
				const problem = marked.has(field.field_id);
				const unnamed = field.field_label.trim() === "";
				return (
					<ListItemButton
						key={field.field_id}
						role="option"
						selected={field.field_id === selectedId}
						aria-selected={field.field_id === selectedId}
						onClick={() => onSelect(field.field_id)}
						data-testid={processBuilderTestIds.fieldRow(field.field_id)}
						data-problem={String(problem)}
						sx={{ gap: 1, borderRadius: 1 }}
					>
						{Icon && <Icon fontSize="small" />}
						<Typography variant="body2" noWrap sx={{ flexGrow: 1, color: problem ? "error.main" : undefined, fontStyle: unnamed ? "italic" : undefined }}>
							{unnamed ? t("fields.unnamed") : field.field_label}
						</Typography>
						<Box sx={{ display: "flex", gap: 0.5 }}>
							{fieldBadges(field).map((badge) => (
								<Chip key={badge} size="small" variant="outlined" label={t(`fields.badge.${badge}`)} data-testid={processBuilderTestIds.fieldBadge(field.field_id, badge)} />
							))}
						</Box>
					</ListItemButton>
				);
			})}
		</List>
	);
}
