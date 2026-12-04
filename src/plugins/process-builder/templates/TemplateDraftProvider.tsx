import { useCallback, useMemo, useState, type ReactNode } from "react";
import * as edit from "../model/edit";
import { elementIds } from "../model/query";
import type { Template } from "../model/types";
import { validateTemplate } from "../model/validate";
import { useProcessBuilderSettings } from "../properties/settings";
import { TemplateDraftContext, type TemplateActions, type TemplateDraft } from "./useTemplateDraft";

/**
 * Holds the draft of the template the page edits (spec STORY-017, section 6).
 * It lives in the page: not in the store and not in the browser. The page puts
 * a new provider (with another `key`) around each template it opens.
 */
export function TemplateDraftProvider({ initial, children }: { initial: Template; children: ReactNode }) {
	const { nameSeparator } = useProcessBuilderSettings();
	const [template, setTemplate] = useState(initial);
	const [saved, setSaved] = useState(initial);
	const [showing, setShowing] = useState(false);

	// The ids of the forms and fields of the saved state: what is not in it was never saved and is deleted when removed.
	const savedIds = useMemo(() => elementIds(saved), [saved]);

	// Functional updates chain, so several actions in one event handler each act on the result of the last.
	const actions = useMemo(() => {
		const changes: Record<string, (template: Template, ...args: never[]) => Template> = {
			...edit,
			removeField: (current, fieldId: string) => (savedIds.has(fieldId) ? edit.removeField(current, fieldId) : edit.discardField(current, fieldId)),
			removeForm: (current, formId: string) => (savedIds.has(formId) ? edit.removeForm(current, formId) : edit.discardForm(current, formId)),
		};
		return Object.fromEntries(
			Object.entries(changes).map(([name, change]) => [
				name,
				(...args: unknown[]) => setTemplate((current) => (change as (template: Template, ...rest: unknown[]) => Template)(current, ...args)),
			]),
		) as unknown as TemplateActions;
	}, [savedIds]);

	const update = useCallback((change: (current: Template) => Template) => setTemplate(change), []);
	const markSaved = useCallback((sent: Template) => {
		setSaved(sent);
		setShowing(false);
	}, []);
	const showProblems = useCallback(() => setShowing(true), []);
	const validate = useCallback(() => validateTemplate(template, nameSeparator), [template, nameSeparator]);

	const dirty = useMemo(() => JSON.stringify(template) !== JSON.stringify(saved), [template, saved]);
	const problems = useMemo(() => (showing ? validateTemplate(template, nameSeparator) : []), [showing, template, nameSeparator]);

	const value = useMemo<TemplateDraft>(
		() => ({ template, dirty, actions, update, markSaved, problems, showProblems, validate }),
		[template, dirty, actions, update, markSaved, problems, showProblems, validate],
	);
	return <TemplateDraftContext.Provider value={value}>{children}</TemplateDraftContext.Provider>;
}
