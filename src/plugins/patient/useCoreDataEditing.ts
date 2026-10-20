import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { modals } from "../../core";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientActions } from "./usePatientActions";

/** The view parameter that opens the master data form (`?edit=1`). It belongs to the page and is dropped when the view changes. */
const editParameter = "edit";

export interface CoreDataEditing {
	/** Whether the form is open: `?edit=1` in the address. */
	editing: boolean;
	/** Selects the patient and keeps the form as it is (open or closed). Asks first if that would lose typed changes. */
	select(piz: string): void;
	/** Opens the form for the patient (and selects them). Asks first if that would lose typed changes. */
	edit(piz: string): void;
	/** Closes the form. Asks first if that would lose typed changes. */
	close(): void;
	/** Closes the form after saving, with no question; follows a changed PIZ. */
	saved(piz: string): void;
	/** The form tells whether it has unsaved changes. */
	setChanged(changed: boolean): void;
}

/**
 * The state of the master data form of the patient page: open or closed
 * (the view parameter `edit`), and what happens to unsaved changes. Whatever
 * would drop typed changes (another patient, closing) asks first; leaving the
 * page by reload or closing the tab asks through the browser. Functions stay the
 * same over renderings.
 */
export function useCoreDataEditing(): CoreDataEditing {
	const { t } = useTranslation("patient");
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { linkToPatient } = usePatientActions();
	const current = useCurrentPatient();
	const editing = searchParams.get(editParameter) === "1";
	const currentPiz = current.status === "found" ? current.patient.primary_hospital_id : undefined;

	const changed = useRef(false);
	const latest = useRef({ editing, currentPiz, linkToPatient, navigate });
	useEffect(() => {
		latest.current = { editing, currentPiz, linkToPatient, navigate };
	});
	useEffect(() => {
		if (!editing) changed.current = false;
	}, [editing]);

	useEffect(() => {
		if (!editing) return;
		const warn = (event: BeforeUnloadEvent) => {
			if (changed.current) event.preventDefault();
		};
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [editing]);

	const go = useCallback(
		async (piz: string | undefined, open: boolean) => {
			const { editing, currentPiz, linkToPatient, navigate } = latest.current;
			if (piz === undefined) return;
			const losesChanges = editing && changed.current && !(open && piz === currentPiz);
			if (losesChanges) {
				const confirmed = await modals.confirm({
					title: t("coreData.discard.title"),
					message: t("coreData.discard.message"),
					confirmText: t("coreData.discard.confirm"),
					cancelText: t("coreData.discard.cancel"),
				});
				if (!confirmed) return;
			}
			const link = linkToPatient(undefined, piz);
			void navigate(open ? `${link}${link.includes("?") ? "&" : "?"}${editParameter}=1` : link);
		},
		[t],
	);

	return {
		editing,
		select: useCallback((piz) => void go(piz, latest.current.editing), [go]),
		edit: useCallback((piz) => void go(piz, true), [go]),
		close: useCallback(() => void go(latest.current.currentPiz, false), [go]),
		saved: useCallback((piz) => {
			changed.current = false;
			const { linkToPatient, navigate } = latest.current;
			void navigate(linkToPatient(undefined, piz));
		}, []),
		setChanged: useCallback((value) => {
			changed.current = value;
		}, []),
	};
}
