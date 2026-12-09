import type { RequestField, RequestForm } from "../model/wire";
import { anchorOf } from "./model";

const childForms = (field: RequestField): RequestForm[] => field.child_forms ?? [];

/** The anchors of all forms in document order (a subform comes with its field, inside its form). */
export function formAnchors(forms: readonly RequestForm[]): string[] {
	return forms.flatMap((form) => [anchorOf.form(form.form_id), ...form.form_fields.flatMap((field) => formAnchors(childForms(field)))]);
}

/** The anchors of all forms and fields in document order. */
export function elementAnchors(forms: readonly RequestForm[]): string[] {
	return forms.flatMap((form) => [anchorOf.form(form.form_id), ...form.form_fields.flatMap((field) => [anchorOf.field(field.field_id), ...elementAnchors(childForms(field))])]);
}

/** The anchors of the forms around `anchor`, outermost first; none for a main form or an unknown anchor. */
export function ancestorForms(forms: readonly RequestForm[], anchor: string): string[] {
	const search = (candidates: readonly RequestForm[], path: string[]): string[] | undefined => {
		for (const form of candidates) {
			const own = anchorOf.form(form.form_id);
			if (own === anchor) return path;
			for (const field of form.form_fields) {
				if (anchorOf.field(field.field_id) === anchor) return [...path, own];
				const found = search(childForms(field), [...path, own]);
				if (found) return found;
			}
		}
		return undefined;
	};
	return search(forms, []) ?? [];
}

/** Whether every one of `all` is in `open` (nothing at all is not „all open“). */
export function allOpen(all: readonly string[], open: ReadonlySet<string>): boolean {
	return all.length > 0 && all.every((anchor) => open.has(anchor));
}

/** The set after a click on a toggle for all: everything open unless it already was, then nothing. */
export function toggleAll(all: readonly string[], open: ReadonlySet<string>): ReadonlySet<string> {
	return allOpen(all, open) ? new Set() : new Set(all);
}

export interface SearchResult {
	/** The anchors of the cards that stay: the hits, what is around them, and what is under a hit. */
	visible: ReadonlySet<string>;
	/** The number of forms and fields that match themselves. */
	matches: number;
	/** The forms that hold a hit and so have to be open while searching. */
	openForms: ReadonlySet<string>;
}

/**
 * The cards that a search leaves. A form or field matches when label, technical
 * name, or id contains the query (case ignored). A card stays when it matches, when
 * something under it matches, or when it lies under a card that matches. A blank
 * query leaves everything (`undefined`). Removed elements count only with `includeRemoved`.
 */
export function searchCards(forms: readonly RequestForm[], query: string, includeRemoved: boolean): SearchResult | undefined {
	const needle = query.trim().toLowerCase();
	if (needle === "") return undefined;
	const hit = (...texts: (string | undefined)[]) => texts.some((text) => text?.toLowerCase().includes(needle));
	const visible = new Set<string>();
	const openForms = new Set<string>();
	let matches = 0;

	/** Adds a whole subtree (below a hit). */
	const addAll = (form: RequestForm) => {
		visible.add(anchorOf.form(form.form_id));
		for (const field of form.form_fields) {
			if (field.active === false && !includeRemoved) continue;
			visible.add(anchorOf.field(field.field_id));
			childForms(field).forEach(addAll);
		}
	};
	/** Returns whether something in the form is a hit. */
	const visitForm = (form: RequestForm): boolean => {
		if (form.active === false && !includeRemoved) return false;
		const anchor = anchorOf.form(form.form_id);
		if (hit(form.form_label, form.form_name, form.form_id)) {
			matches += 1;
			addAll(form);
			// Hits below still count (and open what holds them).
			visitFields(form, anchor);
			return true;
		}
		const inside = visitFields(form, anchor);
		if (inside) visible.add(anchor);
		return inside;
	};
	const visitFields = (form: RequestForm, formAnchor: string): boolean => {
		let any = false;
		for (const field of form.form_fields) {
			if (field.active === false && !includeRemoved) continue;
			const anchor = anchorOf.field(field.field_id);
			const own = hit(field.field_label, field.field_name, field.field_id);
			if (own) {
				matches += 1;
				visible.add(anchor);
				childForms(field).forEach(addAll);
			}
			let below = false;
			for (const child of childForms(field)) if (visitForm(child)) below = true;
			if (own || below) {
				any = true;
				visible.add(anchor);
				if (below) openForms.add(formAnchor);
			}
		}
		if (any) openForms.add(formAnchor);
		return any;
	};
	for (const form of forms) visitForm(form);
	return { visible, matches, openForms };
}
