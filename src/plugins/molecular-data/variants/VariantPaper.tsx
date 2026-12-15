import { Box, Chip, Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { molecularDataTestIds } from "../testIds";
import type { SnvRow } from "../types";
import { formatValue } from "./formatValue";
import { paperPadding, slotGap, valueOf } from "./paperGrid";
import type { ResolvedField, ResolvedSlot } from "./resolveLayout";

function Field({ field, row }: { field: ResolvedField; row: SnvRow }) {
	const { t, i18n } = useTranslation("molecular-data");
	const value = valueOf(row, field.path);
	if (field.display === "flag") {
		const on = (Array.isArray(value) ? value : [value]).some((item) => item === true);
		return on ? <Chip size="small" label={field.label} sx={{ alignSelf: "flex-start" }} /> : null;
	}
	const text = formatValue(value, field.column, i18n.language, { yes: t("variants.yes"), no: t("variants.no") });
	if (text === "") return null;
	switch (field.display) {
		case "strong":
			return (
				<Typography variant="subtitle1" component="span" sx={{ fontWeight: 700, overflowWrap: "anywhere" }}>
					{text}
				</Typography>
			);
		case "secondary":
			return (
				<Typography variant="caption" component="span" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
					{text}
				</Typography>
			);
		case "chip":
			return <Chip size="small" variant="outlined" label={text} sx={{ alignSelf: "flex-start" }} />;
		default:
			return (
				<Typography variant="body2" component="span" sx={{ overflowWrap: "anywhere" }}>
					{text}
				</Typography>
			);
	}
}

/** The paper of one variant: a grid whose tracks are the slots; the fields of a slot stand one below the other. */
export function VariantPaper({ row, slots }: { row: SnvRow; slots: ResolvedSlot[] }) {
	return (
		<Paper
			variant="outlined"
			data-testid={molecularDataTestIds.variantPaper(row.variant_id)}
			sx={{ display: "grid", gridTemplateColumns: slots.map((slot) => slot.width).join(" "), columnGap: slotGap, px: paperPadding, py: 1.25 }}
		>
			{slots.map((slot) => (
				<Box key={slot.key} data-testid={molecularDataTestIds.variantSlot(row.variant_id, slot.key)} sx={{ display: "flex", flexDirection: "column", gap: 0.25, minWidth: 0 }}>
					{slot.fields.map((field) => (
						<Field key={field.path.join("/")} field={field} row={row} />
					))}
				</Box>
			))}
		</Paper>
	);
}
