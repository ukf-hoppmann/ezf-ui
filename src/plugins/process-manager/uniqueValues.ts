import type { TakenValues } from "./validateForm";

/** The values already given to unique fields, by `field_id`. */
export type LoadedUniqueValues = Readonly<Record<string, readonly unknown[]>>;

/** The values of the answer as one flat list: the backend may group them in lists; anything that is no list gives none. */
export function flattenValues(values: unknown): unknown[] {
	return Array.isArray(values) ? values.flat(Infinity) : [];
}

/** `TakenValues` for `validateForm` and `FormView` from the loaded values; a field that was not loaded has none. */
export function takenValuesOf(loaded: LoadedUniqueValues): TakenValues {
	return (field) => loaded[field.field_id] ?? [];
}
