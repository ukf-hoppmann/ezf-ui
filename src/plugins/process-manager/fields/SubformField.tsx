import AddIcon from "@mui/icons-material/Add";
import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useEntryActions, useFormNode } from "../entries/entryActions";
import type { FieldComponentProps } from "./fieldRegister";
import { formNodeKey } from "../tree/processTree";
import { subformFieldState } from "../form/provisionalEntries";
import { useSubformOpen } from "./subformOpen";
import { processManagerTestIds } from "../testIds";

/**
 * A subform field in a form: its label, how many entries it has, and the
 * button „Neuer Eintrag“ (or „Eintrag öffnen“ when the field takes only one
 * entry and has it). Everything it shows comes from the field of the form, not
 * from the tree; the tree is only the way to the entries: the click goes by the
 * node of the form. It needs that node and the actions of the page; without
 * them (a form shown outside of the page) it shows nothing. With `SubformOpenProvider` it needs
 * neither: it shows its label and one button of the provider (no entries).
 */
export function SubformField({ field, readOnly }: FieldComponentProps) {
	const { t } = useTranslation("process-manager");
	const node = useFormNode();
	const actions = useEntryActions();
	const subformOpen = useSubformOpen();
	const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, border: 1, borderStyle: "dashed", borderColor: "divider", borderRadius: 1, px: 1.5, py: 1 } as const;
	if (subformOpen) {
		return (
			<Box data-testid={processManagerTestIds.subformRow(field.field_id)} sx={row}>
				<Typography variant="body2" sx={{ fontWeight: 500 }}>
					{field.field_label}
				</Typography>
				<Button size="small" variant="outlined" onClick={() => subformOpen.open(field)} data-testid={processManagerTestIds.subformOpenButton(field.field_id)}>
					{subformOpen.label}
				</Button>
			</Box>
		);
	}
	if (!node || !actions) return null;

	const { count, canAdd } = subformFieldState(field);
	return (
		<Box
			data-testid={processManagerTestIds.subformRow(field.field_id)}
			sx={row}
		>
			<Typography variant="body2">
				<Typography component="span" variant="body2" sx={{ fontWeight: 500 }}>
					{field.field_label}
				</Typography>
				{" · "}
				<span data-testid={processManagerTestIds.subformCount(field.field_id)}>{t("subform.entryCount", { count })}</span>
			</Typography>
			{/* Read only: a new entry would change data and is left out; opening the one entry of a single-entry field only navigates. */}
			{!(readOnly && canAdd) && (
				<Button
					size="small"
					variant="outlined"
					startIcon={canAdd ? <AddIcon /> : undefined}
					onClick={() => actions.startEntry(formNodeKey(node), field.field_id)}
					data-testid={processManagerTestIds.subformAddButton(field.field_id)}
				>
					{canAdd ? t("subform.newEntry") : t("subform.openEntry")}
				</Button>
			)}
		</Box>
	);
}
