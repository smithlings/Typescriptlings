// Wrong: two addresses are the same text without their tokens, and the first page is lost
// Caught by: two pages that differ only in their token
const HIDDEN = "***";
const SECRET_NAME = /password|token/i;
/** One parameter of an address: the character before it, its name and its value. */
const PARAMETER = /([?&#])([^=&#\s]*)=([^&#\s]*)/g;

export function forLog(value: unknown): string {
	return JSON.stringify(visible(value, []), null, 2);
}

/** A copy that holds only what JSON can write, without the secrets. `above` are the objects that this value lies in. */
function visible(value: unknown, above: readonly object[]): unknown {
	if (typeof value === "string") return withoutSecrets(value);
	if (typeof value === "boolean" || value === null) return value;
	if (typeof value !== "object") return String(value);
	if (above.includes(value)) return "[the same object as further up]";
	if (value instanceof Date) return Number.isNaN(value.getTime()) ? String(value) : value.toISOString();
	if (value instanceof URL) return visible(value.href, above);

	const inside = [...above, value];
	const field = ([name, content]: [unknown, unknown]): [unknown, unknown] => [
		visible(name, inside),
		isSecretName(name) ? HIDDEN : visible(content, inside),
	];
	if (Array.isArray(value) || value instanceof Set) return Array.from(value, (item) => visible(item, inside));
	if (value instanceof Map) return Array.from(value, field);

	const fields = Object.entries(value);
	// These belong to an error, and Object.entries does not show them.
	if (Error.isError(value)) {
		fields.unshift(["name", value.name], ["message", value.message]);
		if (value.cause !== undefined) fields.push(["cause", value.cause]);
		if (value instanceof AggregateError) fields.push(["errors", value.errors]);
	}
	return Object.fromEntries(fields.map(field));
}

function isSecretName(name: unknown): boolean {
	return typeof name === "string" && SECRET_NAME.test(name) && name.search(PARAMETER) === -1;
}

function withoutSecrets(text: string): string {
	return text.replace(PARAMETER, (all, before: string, name: string) => (SECRET_NAME.test(name) ? `${before}${name}=${HIDDEN}` : all));
}
