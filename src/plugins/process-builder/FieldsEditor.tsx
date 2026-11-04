import AddIcon from "@mui/icons-material/Add";
import { Box, Button, ListItemIcon, ListItemText, Menu, MenuItem, Stack } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FieldList } from "./FieldList";
import { FieldPalette } from "./FieldPalette";
import { fieldTypeIcons, fieldTypes } from "./fieldTypes";
import { newField } from "./model/createTemplate";
import { activeFields, findForm } from "./model/query";
import { processBuilderTestIds } from "./testIds";
import { useFieldSelection } from "./useFieldSelection";
import { useTemplateDraft } from "./useTemplateDraft";

/**
 * The fields of one form: „+ Feld“, the palette of the field types to drag in
 * (`FieldPalette`), and the list (`FieldList`). A new field is placed behind
 * the chosen one, else at the end, and is chosen at once. The chosen field is
 * the one of the page (`useFieldSelection`); its settings stand in the
 * properties on the right (`PropertiesPanel`).
 */
export function FieldsEditor({ formId }: { formId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions, problems } = useTemplateDraft();
	const { selectedId, select } = useFieldSelection();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	const form = findForm(template, formId);
	if (!form) return null;
	const fields = activeFields(form);
	const marked = new Set(problems.filter((problem) => problem.element === "field").map((problem) => problem.id));

	const add = (type: (typeof fieldTypes)[number]) => {
		const field = newField(type);
		const at = selectedId === undefined ? undefined : fields.findIndex((candidate) => candidate.field_id === selectedId) + 1;
		actions.insertField(formId, field, at);
		select(field.field_id);
		setAnchor(null);
	};

	return (
		<Stack spacing={1} sx={{ mt: 2 }}>
			<Box>
				<Button variant="outlined" startIcon={<AddIcon />} onClick={(event) => setAnchor(event.currentTarget)} aria-haspopup="menu" data-testid={processBuilderTestIds.addFieldButton}>
					{t("fields.add")}
				</Button>
				<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
					{fieldTypes.map((type) => {
						const Icon = fieldTypeIcons[type];
						return (
							<MenuItem key={type} onClick={() => add(type)} data-testid={processBuilderTestIds.addFieldType(type)}>
								<ListItemIcon>
									<Icon fontSize="small" />
								</ListItemIcon>
								<ListItemText>{t(`fieldType.${type}`)}</ListItemText>
							</MenuItem>
						);
					})}
				</Menu>
			</Box>
			<FieldPalette />
			<FieldList formId={formId} fields={fields} selectedId={selectedId} marked={marked} onSelect={select} />
		</Stack>
	);
}
