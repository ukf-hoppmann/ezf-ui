import { Box, Chip, Paper, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { molecularDataTestIds } from "../testIds";
import type { SnvRow } from "../types";
import { formatValue } from "./formatValue";
import type { ChipColor } from "./paperLayoutSource";
import { paperPadding, slotGap, valueOf } from "./paperGrid";
import { toLines, type ResolvedField, type ResolvedSlot } from "./resolveLayout";

function chipOf(text: string, color: ChipColor | undefined) {
	return color ? <Chip size="small" color={color} label={text} /> : <Chip size="small" variant="outlined" label={text} />;
}

function Field({ field, row }: { field: ResolvedField; row: SnvRow }) {
	const { t, i18n } = useTranslation("molecular-data");
	const value = valueOf(row, field.path);
	if (field.display === "flag") {
		const on = (Array.isArray(value) ? value : [value]).some((item) => item === true);
		return on ? <Chip size="small" label={field.label} /> : null;
	}
	const formatted = formatValue(value, field.column, i18n.language, { yes: t("variants.yes"), no: t("variants.no") });
	if (formatted === "") {
		return field.display === "chip" && field.emptyDashed ? (
			<Box component="span" role="img" aria-label={t("variants.empty")} sx={{ display: "inline-block", width: 40, height: 24, borderRadius: 4, border: 1, borderStyle: "dashed", borderColor: "text.secondary", boxSizing: "border-box" }} />
		) : null;
	}
	const text = `${field.prefix}${formatted}${field.suffix}`;
	switch (field.display) {
		case "strong":
			return (
				<Typography variant="subtitle1" component="span" sx={{ fontWeight: 700, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
					{text}
				</Typography>
			);
		case "secondary":
			return (
				<Typography variant="caption" component="span" color="text.secondary" sx={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
					{text}
				</Typography>
			);
		case "chip":
			return chipOf(text, field.colors[formatted]);
		default:
			return (
				<Typography variant="body2" component="span" sx={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
					{text}
				</Typography>
			);
	}
}

/** Chips and flags in one line keep a gap; text parts join without one (their `prefix` and `suffix` set the spacing). */
const isChip = (field: ResolvedField) => field.display === "chip" || field.display === "flag";

/** The paper of one variant: a grid whose tracks are the slots; the lines of a slot stand one below the other, the fields of a line side by side. */
export function VariantPaper({ row, slots }: { row: SnvRow; slots: ResolvedSlot[] }) {
	return (
		<Paper
			variant="outlined"
			data-testid={molecularDataTestIds.variantPaper(row.variant_id)}
			sx={{ display: "grid", gridTemplateColumns: slots.map((slot) => slot.width).join(" "), columnGap: slotGap, px: paperPadding, py: 1.25 }}
		>
			{slots.map((slot) => (
				<Box key={slot.key} data-testid={molecularDataTestIds.variantSlot(row.variant_id, slot.key)} sx={{ display: "flex", flexDirection: "column", gap: 0.25, minWidth: 0 }}>
					{toLines(slot.fields).map((line) => (
						<Box key={line[0]!.path.join("/")} sx={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: line.some(isChip) ? 0.5 : 0, rowGap: 0.5, minWidth: 0 }}>
							{line.map((field) => (
								<Field key={field.path.join("/")} field={field} row={row} />
							))}
						</Box>
					))}
				</Box>
			))}
		</Paper>
	);
}
