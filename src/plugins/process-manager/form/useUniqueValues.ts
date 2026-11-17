import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLazyGetFieldExtensionQuery } from "../api";
import { hasOption } from "../fields/fieldOptions";
import { takenValuesOf, type LoadedUniqueValues } from "./uniqueValues";
import type { FormField } from "../types";
import type { TakenValues } from "./validateForm";

export interface UniqueValues {
	/** The values already given to a unique field; none for a field that was not loaded (yet). */
	takenValues: TakenValues;
	/** Called when the user enters a field: loads the values of a unique field, once. */
	onFieldFocus(field: FormField): void;
	/** Drops the loaded values, e.g. after a save, so the own value never counts as taken. */
	reset(): void;
}

/**
 * The values already given to the unique fields of a form (`formId`, with
 * `formValueId` once it is saved). A field is loaded when the user first
 * enters it; a failed load leaves the field unchecked and is tried again on
 * the next entry. An answer that arrives after `reset` is ignored: it may
 * predate the save.
 */
export function useUniqueValues(formId: string, formValueId: string | undefined): UniqueValues {
	const [load] = useLazyGetFieldExtensionQuery();
	const [loaded, setLoaded] = useState<LoadedUniqueValues>({});
	const requested = useRef(new Set<string>());
	const generation = useRef(0);
	const latest = useRef({ formId, formValueId, load });
	useEffect(() => {
		latest.current = { formId, formValueId, load };
	});

	const onFieldFocus = useCallback((field: FormField) => {
		if (!hasOption(field, "unique_fieldvalue") || requested.current.has(field.field_id)) return;
		const { formId, formValueId, load } = latest.current;
		const started = generation.current;
		requested.current.add(field.field_id);
		load({ fieldId: field.field_id, formId, ...(formValueId === undefined ? {} : { formValueId }) })
			.unwrap()
			.then((values) => {
				if (started === generation.current) setLoaded((current) => ({ ...current, [field.field_id]: values }));
			})
			.catch(() => {
				if (started === generation.current) requested.current.delete(field.field_id);
			});
	}, []);

	const reset = useCallback(() => {
		generation.current += 1;
		requested.current.clear();
		setLoaded({});
	}, []);

	const takenValues = useMemo(() => takenValuesOf(loaded), [loaded]);
	return useMemo(() => ({ takenValues, onFieldFocus, reset }), [takenValues, onFieldFocus, reset]);
}
