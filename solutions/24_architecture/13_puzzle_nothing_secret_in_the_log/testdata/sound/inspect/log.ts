// Sound: the copy keeps its Maps, dates and circles, because inspect can write them all, so there is less to translate
import { inspect } from "node:util";

const HIDDEN = "***";
const SECRET_NAME = /password|token/i;
/** One parameter of an address: the character before it, its name and its value. */
const PARAMETER = /([?&#])([^=&#\s]*)=([^&#\s]*)/g;

export function forLog(value: unknown): string {
	return inspect(clean(value, new Map()), { depth: Infinity, maxArrayLength: null, maxStringLength: null });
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
		for (const item of value) set.add(unused(clean(item, copies), (other) => set.has(other)));
		return set;
	}
	if (value instanceof Map) {
		const map = start(new Map());
		for (const [name, inside] of value)
			map.set(
				unused(clean(name, copies), (key) => map.has(key)),
				content(name, inside),
			);
		return map;
	}
	const copy = start<Record<string, unknown>>({});
	if (Error.isError(value)) {
		copy.name = value.name;
		copy.message = withoutSecrets(value.message);
		copy.cause = clean(value.cause, copies);
	}
	for (const [name, inside] of Object.entries(value)) {
		copy[String(unused(withoutSecrets(name), (key) => String(key) in copy))] = content(name, inside);
	}
	return copy;
}

/** Without their tokens two texts can be the same. The second one gets a star more. */
function unused(text: unknown, isUsed: (text: unknown) => boolean): unknown {
	while (typeof text === "string" && isUsed(text)) text += "*";
	return text;
}

function isSecretName(name: unknown): boolean {
	const text = name instanceof URL ? name.href : name;
	return typeof text === "string" && SECRET_NAME.test(text) && text.search(PARAMETER) === -1;
}

function withoutSecrets(text: string): string {
	return text.replace(PARAMETER, (all, before: string, name: string) => (SECRET_NAME.test(name) ? `${before}${name}=${HIDDEN}` : all));
}
