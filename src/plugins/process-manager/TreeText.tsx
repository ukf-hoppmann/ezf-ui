import { Box, Popper, ToggleButton, ToggleButtonGroup, Tooltip, Typography, type SxProps, type Theme } from "@mui/material";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { NameModeContext, nameModes, type NameMode } from "./nameMode";
import { processManagerTestIds } from "./testIds";

/** The switch between the two ways to show a long name; a trial until the owner has decided which one stays. */
export function NameModeSwitch({ mode, onChange }: { mode: NameMode; onChange(mode: NameMode): void }) {
	const { t } = useTranslation("process-manager");
	return (
		<Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1, pb: 1 }}>
			<Typography variant="caption" color="text.secondary">
				{t("tree.nameMode")}
			</Typography>
			<ToggleButtonGroup
				size="small"
				exclusive
				value={mode}
				onChange={(_event, next: NameMode | null) => next && onChange(next)}
				aria-label={t("tree.nameMode")}
				data-testid={processManagerTestIds.nameModeSwitch}
			>
				{nameModes.map((option) => (
					<ToggleButton key={option} value={option} sx={{ py: 0, px: 1, textTransform: "none" }} data-testid={processManagerTestIds.nameModeOption(option)}>
						{t(option === "tooltip" ? "tree.nameModeTooltip" : "tree.nameModeExpand")}
					</ToggleButton>
				))}
			</ToggleButtonGroup>
		</Box>
	);
}

/**
 * The text of a row of the tree, cut off with „…“ when it does not fit. While
 * the pointer is on it and it is cut, the full text shows as the name mode
 * says: in a tooltip, or laid over the text and the rows beside it.
 */
export function RowText({ text, sx }: { text: string; sx?: SxProps<Theme> }) {
	const mode = useContext(NameModeContext);
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [hovered, setHovered] = useState(false);
	const [cut, setCut] = useState(false);

	const onEnter = () => {
		setCut(anchor !== null && anchor.scrollWidth > anchor.clientWidth);
		setHovered(true);
	};

	const label = (
		<Typography ref={setAnchor} variant="body2" noWrap sx={sx} onMouseEnter={onEnter} onMouseLeave={() => setHovered(false)}>
			{text}
		</Typography>
	);
	if (mode === "tooltip") {
		return (
			<Tooltip title={cut ? text : ""} enterDelay={400} placement="bottom-start">
				{label}
			</Tooltip>
		);
	}
	return (
		<>
			{label}
			<Popper
				open={hovered && cut}
				anchorEl={anchor}
				placement="bottom-start"
				modifiers={[{ name: "offset", options: { offset: ({ reference }: { reference: { height: number } }) => [-4, -reference.height] } }]}
				sx={{ zIndex: (theme) => theme.zIndex.tooltip, pointerEvents: "none" }}
			>
				<Typography
					variant="body2"
					data-testid={processManagerTestIds.treeNameExpanded}
					sx={[{ whiteSpace: "nowrap", color: "text.primary", bgcolor: "background.paper", boxShadow: 4, borderRadius: 0.5, pl: 0.5, pr: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}
				>
					{text}
				</Typography>
			</Popper>
		</>
	);
}
