// Pagination parameters from a query string, parsed with arktype (21) and
// returned as a Result (10_errors/05), because a bad query is the client's
// mistake. The tests include a garbage property: whatever query arrives,
// parsePage must answer, never throw. Throwing on garbage turns a bad link
// into a 500.
//
// fc.dictionary(fc.string(), fc.string()) generates arbitrary query objects,
// including empty keys, odd unicode, and keys like "__proto__".
//
// TODO:
//  1. Return the errors as a value instead of throwing (10, 21).
//  2. Read the property's counterexample if it fails: it is the query that
//     broke your code.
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
	return out instanceof type.errors ? { ok: false, error: out.summary } : { ok: true, value: out };
}
