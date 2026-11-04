import { alpha, type Theme } from "@mui/material/styles";

/** Class of the icon of a row; the icon of the chosen row takes the primary color. */
export const treeIconClass = "shared-tree-icon";

/**
 * The look of a tree, from the theme: a guide line for each level, the chosen
 * row in the primary color with a bar on the left. Use as `sx` of a
 * `SimpleTreeView`; a tree adds its own rules beside it.
 */
export const treeStyle = (theme: Theme) => {
	const chosen = alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity);
	const chosenHover = alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity);
	return {
		"& .MuiTreeItem-content": { borderRadius: 1, py: 0.5 },
		"& .MuiTreeItem-groupTransition": { ml: 1.5, pl: 0.5, borderLeft: `1px solid ${theme.palette.divider}` },
		"& .MuiTreeItem-content[data-selected], & .MuiTreeItem-content[data-selected][data-focused]": {
			bgcolor: chosen,
			color: "primary.main",
			boxShadow: `inset 3px 0 0 ${theme.palette.primary.main}`,
			borderTopLeftRadius: 0,
			borderBottomLeftRadius: 0,
		},
		"& .MuiTreeItem-content[data-selected]:hover": { bgcolor: chosenHover },
		[`& .MuiTreeItem-content[data-selected] .${treeIconClass}`]: { color: "primary.main" },
	};
};
