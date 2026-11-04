import AddIcon from "@mui/icons-material/Add";
import { Box, Button, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDropListener } from "./dnd/dropEvents";
import { FieldList } from "./FieldList";
import { FieldPalette } from "./FieldPalette";
import { FieldSettings } from "./FieldSettings";
import { fieldTypeIcons, fieldTypes } from "./fieldTypes";
import { newField } from "./model/createTemplate";
import { activeFields } from "./model/query";
import { processBuilderTestIds } from "./testIds";
import { useTemplateDraft } from "./useTemplateDraft";
import { findForm } from "./model/query";

/**
 * The fields of one form (variant C of the mockup): the list with „+ Feld“ on
 * the left, the settings of the chosen field beside it. A new field is placed
 * behind the chosen one, else at the end, and is chosen at once. Below the
 * button is the palette of the field types to drag in (`FieldPalette`). The chosen
 * field is a matter of the view only; a new form starts without one.
 */
export function FieldsEditor({ formId }: { formId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions, problems } = useTemplateDraft();
	const [chosen, setChosen] = useState<string | undefined>(undefined);
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);

	// A field type dropped into this form is chosen at once, like one added with „+ Feld“.
	useDropListener((result) => {
		if (result.addedFieldId !== undefined && result.addedToFormId === formId) setChosen(result.addedFieldId);
	});

	const form = findForm(template, formId);
	if (!form) return null;
	const fields = activeFields(form);
	const selectedId = fields.some((field) => field.field_id === chosen) ? chosen : undefined;
	const marked = new Set(problems.filter((problem) => problem.element === "field").map((problem) => problem.id));

	const add = (type: (typeof fieldTypes)[number]) => {
		const field = newField(type);
		const at = selectedId === undefined ? undefined : fields.findIndex((candidate) => candidate.field_id === selectedId) + 1;
		actions.insertField(formId, field, at);
		setChosen(field.field_id);
		setAnchor(null);
	};

	return (
		<Box sx={{ display: "grid", gridTemplateColumns: "minmax(220px, 1fr) minmax(260px, 1fr)", gap: 2, mt: 2 }}>
			<Stack spacing={1}>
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
				<FieldList formId={formId} fields={fields} selectedId={selectedId} marked={marked} onSelect={setChosen} />
			</Stack>
			<Box>
				{selectedId === undefined ? (
					<Typography color="text.secondary" data-testid={processBuilderTestIds.noFieldSelectedNotice}>
						{t("fields.noneSelected")}
					</Typography>
				) : (
					<FieldSettings fieldId={selectedId} onRemoved={() => setChosen(undefined)} />
				)}
			</Box>
		</Box>
	);
}
