// With noUncheckedIndexedAccess, reading an array element or a record key by
// index gives T | undefined, because the index might be past the end. Plain
// strict mode assumes every index exists, which is how "Cannot read
// properties of undefined" reaches production.
//
//	const first = names[0];            // string | undefined
//	if (first === undefined) return;   // string from here on
//
// A `!` after the index silences the compiler. Each `!` is a promise that
// the value is there, and the compiler stops checking that promise.
//
// Done when: request_line.ts type-checks without `!`, and `parseRequestLine`
// returns the method and path of a line with exactly two parts whose path
// starts with "/", and undefined for anything else.
/** Parses "GET /users/42" into its method and path. */
export function parseRequestLine(line: string): { method: string; path: string } | undefined {
	const [method, path, ...rest] = line.trim().split(/\s+/);
	if (method === undefined || path === undefined || rest.length > 0 || !path.startsWith("/")) return undefined;
	return { method: method.toUpperCase(), path };
}
