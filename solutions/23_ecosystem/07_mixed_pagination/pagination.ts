// Pagination parameters from a query string, parsed with arktype (21) and
// returned as a Result (10_errors/05), because a bad query is the client's
// mistake. A throw on garbage turns a bad link into a 500.
//
// The tests include a garbage property: whatever query arrives, parsePage
// must answer. fc.dictionary(fc.string(), fc.string()) generates arbitrary
// query objects, including empty keys, odd unicode, and keys like
// "__proto__"; it almost never makes a page or limit key, so a fc.record adds
// those. If the property fails, its counterexample broke the code.
//
// Done when: `parsePage` gives page 1 and limit 20 by default, parses page
// and limit and ignores other params, and for any query at all returns a
// Result instead of throwing: ok with values in range, or an error that
// names the bad param.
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
