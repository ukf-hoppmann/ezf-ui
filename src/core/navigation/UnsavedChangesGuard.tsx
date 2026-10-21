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
 * page has reported unsaved changes (`useUnsavedChanges`). A held change of
 * path asks once for all reports; confirming goes on, declining leaves
 * address and entries as they are. Changes of the query are left to the page.
 * Renders nothing; needs a data router above it.
 */
export function UnsavedChangesGuard({ registry = unsavedChanges, modals = defaultModals }: UnsavedChangesGuardProps) {
	const { t } = useTranslation("core");
	const blocker = useBlocker(
		({ currentLocation, nextLocation }) => registry.hasChanges() && currentLocation.pathname !== nextLocation.pathname,
	);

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
