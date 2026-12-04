import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useBanners, useLogger, type BannerRequest } from "../../../core";
import { loadCacheKey, useGetSnvStateQuery, useLoadSnvDataMutation } from "../api";
import { changedElsewhere, stateKey, type StateKey } from "./changedState";
import { toLoadedState } from "./loadedState";
import { warningBanners, type WarningBanner } from "./warningBanners";

/** How long the notice about a changed state stays. */
const changedNoticeMs = 4000;

type Handle = ReturnType<ReturnType<typeof useBanners>["show"]>;

/**
 * The banners of the loaded state, for the page that shows it. At every
 * request of the state (opening the page, coming back to the browser tab) the
 * warnings of the state lead to one banner per kind, none while one of that
 * kind is still open; a banner stays until the user closes it, and the page
 * closes it itself when the state no longer holds the warning or the page is
 * left (rule 1.3 of `core.md`). A change by another tab shows a short notice.
 * Codes that only an administrator can act on are logged without ids or
 * messages.
 */
export function useStateBanners(): void {
	const { t } = useTranslation("molecular-data");
	const banners = useBanners();
	const logger = useLogger();
	const query = useGetSnvStateQuery(undefined, { refetchOnFocus: true });
	const [, { data: loadAnswer }] = useLoadSnvDataMutation({ fixedCacheKey: loadCacheKey });
	const ownGeneration = loadAnswer?.status === "loaded" ? loadAnswer.generation : undefined;

	const open = useRef<Partial<Record<WarningBanner["kind"], Handle>>>({});
	const previous = useRef<StateKey>(undefined);

	// Warnings: on every answer of the backend, also when it equals the last one.
	const answered = query.fulfilledTimeStamp;
	const data = query.data;
	useEffect(() => {
		const wanted = data?.status === "loaded" ? warningBanners(data.warnings) : { banners: [], logOnly: [] };
		const request = (banner: WarningBanner): BannerRequest => ({
			severity: "warning",
			dismissible: true,
			message: banner.kind === "analysis" ? t("warning.analysis") : banner.message,
		});
		for (const kind of ["analysis", "mismatch"] as const) {
			const banner = wanted.banners.find((candidate) => candidate.kind === kind);
			const handle = open.current[kind];
			const isOpen = handle !== undefined && banners.getSnapshot().some((visible) => visible.handle === handle);
			if (!banner) {
				handle?.close();
				delete open.current[kind];
			} else if (!isOpen) {
				open.current[kind] = banners.show(request(banner));
			}
		}
		for (const code of wanted.logOnly) logger.warn({ action: "state-warning", message: `the backend reports ${code}` });
		// eslint-disable-next-line react-hooks/exhaustive-deps -- only a new answer of the backend counts
	}, [answered]);

	// A change by another tab.
	const key = data === undefined ? undefined : stateKey(toLoadedState({ data, isError: false, error: undefined, refetch: () => undefined }));
	const keyText = JSON.stringify(key);
	useEffect(() => {
		if (key === undefined) return;
		if (changedElsewhere(previous.current, key, ownGeneration)) banners.show({ severity: "info", message: t("changed"), autoHideMs: changedNoticeMs });
		previous.current = key;
		// eslint-disable-next-line react-hooks/exhaustive-deps -- `keyText` stands for the content of `key`
	}, [keyText, ownGeneration]);

	// Leaving the page: the reminders go; they return when the page is opened again.
	useEffect(() => {
		const handles = open.current;
		return () => {
			for (const handle of Object.values(handles)) handle?.close();
		};
	}, []);
}
