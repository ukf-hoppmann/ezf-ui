import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { useNavigateUnguarded } from "../../../core";

export type EditorMode = "edit" | "preview";

/**
 * The mode of the editor page: `mode=preview` in the address shows the preview
 * of the selected form, anything else the editing (spec STORY-019, section 2).
 * It is a view parameter, so a reload stays in the mode. Changing it is a new
 * entry in the history and never asks about unsaved changes: the draft stays,
 * only the view changes.
 */
export function usePreviewMode(): { mode: EditorMode; setMode(mode: EditorMode): void } {
	const [params] = useSearchParams();
	const navigateUnguarded = useNavigateUnguarded();
	const mode: EditorMode = params.get("mode") === "preview" ? "preview" : "edit";

	const setMode = useCallback(
		(next: EditorMode) => {
			const search = new URLSearchParams(params);
			if (next === "preview") search.set("mode", "preview");
			else search.delete("mode");
			navigateUnguarded({ search: `?${search.toString()}` });
		},
		[params, navigateUnguarded],
	);
	return { mode, setMode };
}
