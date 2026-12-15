import { Box, Typography } from "@mui/material";
import { molecularDataTestIds } from "../testIds";
import { paperPadding, slotGap } from "./paperGrid";
import type { ResolvedSlot } from "./resolveLayout";

/** The header row over the papers: the label of every slot, on the same tracks as the papers. */
export function VariantsHeader({ slots }: { slots: ResolvedSlot[] }) {
	return (
		<Box
			data-testid={molecularDataTestIds.variantsHeader}
			sx={{ display: "grid", gridTemplateColumns: slots.map((slot) => slot.width).join(" "), columnGap: slotGap, px: paperPadding, border: 1, borderColor: "transparent" }}
		>
			{slots.map((slot) => (
				<Typography key={slot.key} variant="overline" color="text.secondary" noWrap sx={{ minWidth: 0 }}>
					{slot.label}
				</Typography>
			))}
		</Box>
	);
}
