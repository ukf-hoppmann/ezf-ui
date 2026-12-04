import { useCallback } from "react";
import { useSearchParams } from "react-router";
import { useNavigateUnguarded } from "../../../core";
import { resolveSelectedForm } from "../model/formTree";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * The form the editor shows: the `form` of the address if it is a form of the
 * draft, else the first main form (spec STORY-017, section 6). A reload shows
 * the same form. Choosing another form is a new entry in the history and never
 * asks about unsaved changes: the draft stays, only the view changes.
 */
export function useFormSelection(): { selectedId: string | undefined; select(formId: string): void } {
	const [params] = useSearchParams();
	const navigateUnguarded = useNavigateUnguarded();
	const { template } = useTemplateDraft();
	const selectedId = resolveSelectedForm(template, params.get("form") ?? undefined);

	const select = useCallback(
		(formId: string) => {
			const next = new URLSearchParams(params);
			next.set("form", formId);
			navigateUnguarded({ search: `?${next.toString()}` });
		},
		[params, navigateUnguarded],
	);
	return { selectedId, select };
}
