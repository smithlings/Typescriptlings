// Wrong: a URL as the key of a Map is no text, so nobody looks whether it is the name of a secret
// Caught by: an address without parameters can be a name
const HIDDEN = "***";
const SECRET_NAME = /password|token/i;
/** One parameter of an address: the character before it, its name and its value. */
const PARAMETER = /([?&#])([^=&#\s]*)=([^&#\s]*)/g;

export function forLog(value: unknown): string {
	return written(value, []);
}

/** `above` are the objects that this value lies in. */
function written(value: unknown, above: readonly object[]): string {
	if (typeof value === "string") return withoutSecrets(value);
	if (typeof value !== "object" || value === null) return String(value);
	if (above.includes(value)) return "[the same object as further up]";
	if (value instanceof Date) return Number.isNaN(value.getTime()) ? String(value) : value.toISOString();
	if (value instanceof URL) return withoutSecrets(value.href);

	const inside = [...above, value];
	if (Array.isArray(value) || value instanceof Set) return `[${Array.from(value, (item) => written(item, inside)).join(", ")}]`;
	const fields = value instanceof Map ? [...value] : Object.entries(value);
	// These belong to an error, and Object.entries does not show them.
	if (Error.isError(value)) fields.unshift(["name", value.name], ["message", value.message], ["cause", value.cause]);
	const lines = fields.map(([name, content]) => {
		return `${written(name, inside)}: ${isSecretName(name) ? HIDDEN : written(content, inside)}`;
	});
	return `{ ${lines.join(", ")} }`;
}

function isSecretName(name: unknown): boolean {
	return typeof name === "string" && SECRET_NAME.test(name) && name.search(PARAMETER) === -1;
}

function withoutSecrets(text: string): string {
	return text.replace(PARAMETER, (all, before: string, name: string) => (SECRET_NAME.test(name) ? `${before}${name}=${HIDDEN}` : all));
}
