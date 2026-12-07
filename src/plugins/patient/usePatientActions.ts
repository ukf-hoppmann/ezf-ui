import { useLayoutEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { useViewLink, type ViewParameters, type ViewTarget } from "../../core";
import { pizParameter } from "./currentPatient";

/** What other plugins can do with the current patient. */
export interface PatientActions {
	/** Selects the patient with this PIZ: stays in the current view, keeps the other context. */
	selectPatient(piz: string): void;
	/** The link to a view (the current one if missing) with the patient with this PIZ and the view parameters `view` of that page; navigates nowhere. */
	linkToPatient(target: ViewTarget | undefined, piz: string, view?: ViewParameters): string;
	/** Deselects the patient: stays in the current view, keeps the other context. */
	clearPatient(): void;
}

/**
 * The actions on the current patient. The object and its functions stay the
 * same over renderings and address changes, so a component that only uses an
 * action does not render again when a patient loads or the address changes;
 * each call uses the address of that moment. Links come from the core
 * (`useViewLink`), `?piz` is never built by hand.
 */
export function usePatientActions(): PatientActions {
	const link = useViewLink();
	const navigate = useNavigate();
	const latest = useRef({ link, navigate });
	useLayoutEffect(() => {
		latest.current = { link, navigate };
	});

	return useMemo<PatientActions>(
		() => ({
			selectPatient: (piz) => {
				const { link, navigate } = latest.current;
				void navigate(link(undefined, { [pizParameter]: piz }));
			},
			linkToPatient: (target, piz, view) => latest.current.link(target, { [pizParameter]: piz }, view),
			clearPatient: () => {
				const { link, navigate } = latest.current;
				void navigate(link(undefined, { [pizParameter]: undefined }));
			},
		}),
		[],
	);
}
