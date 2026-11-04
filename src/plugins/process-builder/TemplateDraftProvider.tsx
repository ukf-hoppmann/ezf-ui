import { useCallback, useMemo, useState, type ReactNode } from "react";
import * as edit from "./model/edit";
import type { Template } from "./model/types";
import { validateTemplate } from "./model/validate";
import { useProcessBuilderSettings } from "./settings";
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

	// Functional updates chain, so several actions in one event handler each act on the result of the last.
	const actions = useMemo(
		() =>
			Object.fromEntries(
				Object.entries(edit).map(([name, change]) => [
					name,
					(...args: unknown[]) => setTemplate((current) => (change as (template: Template, ...rest: unknown[]) => Template)(current, ...args)),
				]),
			) as unknown as TemplateActions,
		[],
	);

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
