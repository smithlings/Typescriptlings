// Wrong: a password that is also a name takes the name out of the log
// Caught by: a customer whose password is her name
import { inspect } from "node:util";

const NAME = /password|token/i;
/** Collects every secret first, and takes them out of the finished text. */
export function forLog(value: unknown): string {
	const secrets = new Set<string>();
	const seen = { hidden: new Set<object>(), open: new Set<object>() };
	const walk = (v: unknown, hidden: boolean): void => {
		if (typeof v === "string") {
			if (hidden && v !== "") secrets.add(v);
			for (const [, s] of v.matchAll(/[?&][^=&#\s]*(?:password|token)[^=&#\s]*=([^&#\s]+)/gi)) secrets.add(s!);
			return;
		}
		if (typeof v !== "object" || v === null) {
			if (hidden && v !== undefined && v !== null) secrets.add(String(v));
			return;
		}
		const met = hidden ? seen.hidden : seen.open;
		if (met.has(v)) return;
		met.add(v);
		if (v instanceof URL) {
			walk(v.href, hidden);
			return;
		}
		if (v instanceof Map) {
			for (const [k, x] of v) {
				walk(k, false);
				walk(x, hidden || (typeof k === "string" && NAME.test(k)));
			}
		} else if (v instanceof Set) for (const x of v) walk(x, hidden);
		else for (const k of Object.getOwnPropertyNames(v)) walk(Reflect.get(v, k), hidden || NAME.test(k));
	};
	walk(value, false);
	let text = inspect(value, { depth: Infinity, maxArrayLength: null, maxStringLength: null });
	for (const s of [...secrets].sort((a, b) => b.length - a.length)) text = text.replaceAll(s, "***");
	return text;
}
