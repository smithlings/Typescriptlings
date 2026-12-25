// Wrong: inspect stops after a hundred entries
// Caught by: a long list and a long text are there to the end
import { inspect } from "node:util";

const HIDDEN = "***";
const SECRET_NAME = /password|token/i;
/** One parameter of an address: the character before it, its name and its value. */
const PARAMETER = /([?&#])([^=&#\s]*)=([^&#\s]*)/g;

export function forLog(value: unknown): string {
	return inspect(clean(value, new Map()), { depth: Infinity });
}

/** The same kinds of things as in the value, without the secrets. `copies` are the ones that exist already. */
function clean(value: unknown, copies: Map<object, unknown>): unknown {
	if (typeof value === "string") return withoutSecrets(value);
	if (typeof value !== "object" || value === null || value instanceof Date) return value;
	if (value instanceof URL) return withoutSecrets(value.href);
	if (copies.has(value)) return copies.get(value);
	const start = <T extends object>(copy: T): T => {
		copies.set(value, copy);
		return copy;
	};
	const content = (name: unknown, inside: unknown) => (isSecretName(name) ? HIDDEN : clean(inside, copies));
	if (Array.isArray(value)) {
		const list = start<unknown[]>([]);
		for (const item of value) list.push(clean(item, copies));
		return list;
	}
	if (value instanceof Set) {
		const set = start(new Set());
		for (const item of value) set.add(clean(item, copies));
		return set;
	}
	if (value instanceof Map) {
		const map = start(new Map());
		for (const [name, inside] of value) map.set(clean(name, copies), content(name, inside));
		return map;
	}
	const copy = start<Record<string, unknown>>({});
	if (Error.isError(value)) {
		copy.name = value.name;
		copy.message = withoutSecrets(value.message);
		copy.cause = clean(value.cause, copies);
		if (value instanceof AggregateError) copy.errors = clean(value.errors, copies);
	}
	for (const [name, inside] of Object.entries(value)) copy[withoutSecrets(name)] = content(name, inside);
	return copy;
}

function isSecretName(name: unknown): boolean {
	return typeof name === "string" && SECRET_NAME.test(name) && name.search(PARAMETER) === -1;
}

/** The text with the secret parameters hidden, also in an address that is packed into another one. */
function withoutSecrets(text: string): string {
	const hidden = text.replace(PARAMETER, (_, before: string, name: string, content: string) => {
		return `${before}${name}=${SECRET_NAME.test(unpacked(name)) ? HIDDEN : withoutSecrets(content)}`;
	});
	const plain = unpacked(hidden);
	if (plain === hidden) return hidden;
	const inside = withoutSecrets(plain);
	return inside === plain ? hidden : inside;
}

/** The text with `%3D` read as `=`. Unlike decodeURIComponent it does not throw at "100% wool". */
function unpacked(text: string): string {
	return text.replace(/%([0-7][0-9a-f])/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)));
}
