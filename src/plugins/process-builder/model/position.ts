/**
 * Puts the items of `sequence` in that order among themselves without touching
 * other items: the positions the sequence's existing items had are handed out
 * again in the new order, so removed items keep their position and a restored
 * one returns to its place. Items of the sequence that are not in `items` yet
 * get positions behind all others and are appended to the result.
 */
export function reposition<T>(
	items: readonly T[],
	sequence: readonly T[],
	{ key, position, withPosition }: { key: (item: T) => string; position: (item: T) => number; withPosition: (item: T, position: number) => T },
): T[] {
	const known = new Set(items.map(key));
	const existing = sequence.filter((item) => known.has(key(item)));
	const fresh = sequence.filter((item) => !known.has(key(item)));
	const next = Math.max(-1, ...items.map(position)) + 1;
	const slots = [...existing.map(position).sort((left, right) => left - right), ...fresh.map((_item, index) => next + index)];
	const assigned = new Map(sequence.map((item, index) => [key(item), slots[index]!]));
	return [...items, ...fresh].map((item) => {
		const slot = assigned.get(key(item));
		return slot === undefined ? item : withPosition(item, slot);
	});
}
