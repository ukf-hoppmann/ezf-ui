import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { modals, useUnsavedChanges, useViewLink } from "../../core";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientActions } from "./usePatientActions";

/** The view parameter next to the table: `edit=1` opens the master data form, `edit=new` the creation. It belongs to the page and is dropped when the view changes. */
const editParameter = "edit";

/** What is next to the table: nothing, the master data of the current patient, or the form for a new patient. */
export type EditMode = "closed" | "edit" | "new";

const parameterValue = { edit: "1", new: "new" } as const;

function modeOf(value: string | null): EditMode {
	if (value === parameterValue.edit) return "edit";
	if (value === parameterValue.new) return "new";
	return "closed";
}

/** The link with the view parameter for `mode` appended (nothing for `closed`). */
function withMode(link: string, mode: EditMode): string {
	return mode === "closed" ? link : `${link}${link.includes("?") ? "&" : "?"}${editParameter}=${parameterValue[mode]}`;
}

export interface CoreDataEditing {
	/** What is next to the table, from `?edit=` in the address. */
	mode: EditMode;
	/** Selects the patient and keeps the mode. Asks first if that would lose typed changes of an edited patient; typed entries of a new patient are kept. */
	select(piz: string): void;
	/** Opens the master data form for the patient (and selects them). Asks first if that would lose typed entries. */
	edit(piz: string): void;
	/** Opens the form for a new patient and keeps the selected patient. Asks first if that would lose typed changes; does nothing if it is open already. */
	create(): void;
	/** Closes the form. Asks first if that would lose typed entries. */
	close(): void;
	/** Closes the form after saving, with no question; goes on with the PIZ the patient has now. */
	saved(piz: string): void;
	/** The form tells whether it has unsaved changes. */
	setChanged(changed: boolean): void;
}

/**
 * The state of the form next to the table of the patient page: closed, editing
 * the master data, or creating a patient (the view parameter `edit`), and what
 * happens to unsaved entries. Whatever would drop typed entries (another
 * patient, another form, closing) asks first; leaving the page (another tab or
 * sidebar entry, the address, a reload) is held by the core, which this hook
 * tells about unsaved entries. Functions stay the same over renderings.
 */
export function useCoreDataEditing(): CoreDataEditing {
	const { t } = useTranslation("patient");
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { linkToPatient } = usePatientActions();
	const viewLink = useViewLink();
	const current = useCurrentPatient();
	const mode = modeOf(searchParams.get(editParameter));
	const currentPiz = current.status === "found" ? current.patient.primary_hospital_id : undefined;

	const changed = useRef(false);
	// The core needs to re-render on a change; the ref serves the callbacks, which must see it at once.
	// The state names the mode the changes belong to, so they are gone with that form.
	const [dirtyIn, setDirtyIn] = useState<EditMode>("closed");
	const latest = useRef({ mode, currentPiz, linkToPatient, viewLink, navigate });
	useEffect(() => {
		latest.current = { mode, currentPiz, linkToPatient, viewLink, navigate };
	});
	useEffect(() => {
		if (mode === "closed") changed.current = false;
	}, [mode]);

	useUnsavedChanges(dirtyIn === mode && mode !== "closed", {
		message: { key: `patient:${mode === "new" ? "newPatient" : "coreData"}.discard.message` },
	});

	/** Goes to `link`; if that loses typed entries, asks first. */
	const go = useCallback(
		async (link: () => string, losesEntries: boolean) => {
			if (losesEntries && changed.current) {
				const key = latest.current.mode === "new" ? "newPatient.discard" : "coreData.discard";
				const confirmed = await modals.confirm({
					title: t("coreData.discard.title"),
					message: t(`${key}.message`),
					confirmText: t("coreData.discard.confirm"),
					cancelText: t("coreData.discard.cancel"),
				});
				if (!confirmed) return;
			}
			void latest.current.navigate(link());
		},
		[t],
	);

	return {
		mode,
		select: useCallback(
			(piz) => {
				const { mode, currentPiz, linkToPatient } = latest.current;
				// The new patient does not depend on the selected one: typed entries stay.
				void go(() => withMode(linkToPatient(undefined, piz), mode), mode === "edit" && piz !== currentPiz);
			},
			[go],
		),
		edit: useCallback(
			(piz) => {
				const { mode, currentPiz, linkToPatient } = latest.current;
				void go(() => withMode(linkToPatient(undefined, piz), "edit"), !(mode === "edit" && piz === currentPiz));
			},
			[go],
		),
		create: useCallback(() => {
			const { mode, viewLink } = latest.current;
			if (mode === "new") return;
			void go(() => withMode(viewLink(), "new"), mode === "edit");
		}, [go]),
		close: useCallback(() => {
			const { mode, viewLink } = latest.current;
			if (mode === "closed") return;
			void go(() => viewLink(), true);
		}, [go]),
		saved: useCallback((piz) => {
			changed.current = false;
			setDirtyIn("closed");
			const { linkToPatient, navigate } = latest.current;
			void navigate(linkToPatient(undefined, piz));
		}, []),
		setChanged: useCallback((value) => {
			changed.current = value;
			setDirtyIn(value ? latest.current.mode : "closed");
		}, []),
	};
}
