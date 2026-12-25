// When something goes wrong in a web shop, the program writes down what it had in its
// hands at that moment: an order, a request, an error, a list of open pages. The support team
// reads that and helps the customer. Last week somebody found a customer's password in there.
// The shop wants:
//
// "Log whatever helps, but never a password or a token, wherever it hides."
//
// Done when: `forLog` makes a text of any such value, without the secrets and with all the rest.
// - The value is a text, a number, a bigint, true, false, null, undefined, a Date or a URL, or it
//   holds such values: an object with fields, a list, a Map, a Set or an Error. It is up to a
//   hundred levels deep, and an object can lead back to itself.
// - A secret belongs to a name that contains "password" or "token", in small or capital letters,
//   such as `X-Api-Token`. Names are the names of fields, the keys of a Map, and the parameters of
//   an address: `/cart?lang=de&token=...`, or behind a `#`. If a key is an address with
//   parameters, only those are names. No address lies inside another one, and nothing else in a
//   text is a secret. The shop has no address with a password before the host, no name written
//   like `%74oken`, and no `AggregateError`.
// - Nothing of a secret is in the text, and everything else is: each value in each place, a date
//   as `toISOString` writes it, and of an Error its name, message, fields and cause.
// - The names of the secrets may stay, and how the text looks is up to you. The value does not
//   change, and a date that is not valid does not stop `forLog`.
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
	const text = name instanceof URL ? name.href : name;
	return typeof text === "string" && SECRET_NAME.test(text) && text.search(PARAMETER) === -1;
}

function withoutSecrets(text: string): string {
	return text.replace(PARAMETER, (all, before: string, name: string) => (SECRET_NAME.test(name) ? `${before}${name}=${HIDDEN}` : all));
}
