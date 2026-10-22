import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useBlocker } from "react-router";
import { modals as defaultModals } from "../modals/modals";
import { translateText } from "../modals/text";
import type { Modals } from "../modals/types";
import { unsavedChanges } from "../unsavedChanges/unsavedChanges";
import type { UnsavedChanges } from "../unsavedChanges/types";

interface UnsavedChangesGuardProps {
	/** Register of the reports; the standard `unsavedChanges` by default. */
	registry?: UnsavedChanges;
	/** Dialog queue for the question; the standard `modals` by default. */
	modals?: Modals;
}

/**
 * Protects against loss of data when the path changes (tab, sidebar entry,
 * typed address) and when the browser tab is reloaded or closed, as long as a
 * page has reported unsaved changes (`useUnsavedChanges`). A change that only
 * touches the query (another patient, a view parameter, back within the page)
 * is held only while a report has `scope: "query"`; a change of the hash never.
 * A held change asks once for all reports; confirming goes on, declining
 * leaves address and entries as they are. A navigation the page starts itself
 * inside `registry.bypassOnce` (`useNavigateUnguarded`) is let through.
 * Renders nothing; needs a data router above it.
 */
export function UnsavedChangesGuard({ registry = unsavedChanges, modals = defaultModals }: UnsavedChangesGuardProps) {
	const { t } = useTranslation("core");
	const blocker = useBlocker(({ currentLocation, nextLocation }) => {
		if (registry.isBypassed()) return false;
		if (currentLocation.pathname !== nextLocation.pathname) return registry.hasChanges();
		return currentLocation.search !== nextLocation.search && registry.holdsQuery();
	});

	// The question for one held change; a re-render while it is open must not ask again.
	const asking = useRef(false);
	useEffect(() => {
		if (blocker.state !== "blocked" || asking.current) return;
		asking.current = true;
		const texts = registry.getSnapshot().flatMap(({ message }) => (message === undefined ? [] : [translateText(t, message)]));
		const general = registry.getSnapshot().some(({ message }) => message === undefined);
		const message = [...new Set(texts), ...(general || texts.length === 0 ? [t("unsavedChanges.message")] : [])].join("\n");
		void modals
			.confirm({
				title: t("unsavedChanges.title"),
				message,
				confirmText: t("unsavedChanges.confirm"),
				cancelText: t("unsavedChanges.cancel"),
			})
			.then((confirmed) => {
				asking.current = false;
				if (confirmed) blocker.proceed();
				else blocker.reset();
			});
	}, [blocker, registry, modals, t]);

	useEffect(() => {
		const warn = (event: BeforeUnloadEvent) => {
			if (registry.hasChanges()) event.preventDefault();
		};
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [registry]);

	return null;
}
