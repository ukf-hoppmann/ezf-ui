const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The value with every UUID in lower case, at any depth, in objects and lists.
 * The backend writes the same UUID in capitals in one endpoint and in lower
 * case in another, so that ids of two answers do not compare equal. A value
 * counts as a UUID by its shape, not by the name of its key; everything else
 * stays as it is. The input is not changed.
 */
export function normalizeUuids<Value>(value: Value): Value {
	if (typeof value === "string") return (uuid.test(value) ? value.toLowerCase() : value) as Value;
	if (Array.isArray(value)) return value.map((item) => normalizeUuids(item)) as Value;
	if (value !== null && typeof value === "object") {
		return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeUuids(item)])) as Value;
	}
	return value;
}
