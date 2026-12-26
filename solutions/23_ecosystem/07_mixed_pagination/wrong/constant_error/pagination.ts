// Wrong: says "bad limit" whichever param is bad
// Caught by: a param that is out of range or not a whole number is refused by name
import { type } from "arktype";

const Page = type({
	"+": "delete",
	page: type("string.integer.parse").to("number.integer >= 1").default("1"),
	limit: type("string.integer.parse").to("1 <= number.integer <= 100").default("20"),
});
export type Page = typeof Page.infer;

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export function parsePage(query: Record<string, string>): Result<Page, string> {
	const out = Page(query);
	return out instanceof type.errors ? { ok: false, error: "bad limit" } : { ok: true, value: out };
}
