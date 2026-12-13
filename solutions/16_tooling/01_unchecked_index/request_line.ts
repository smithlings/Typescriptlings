// With noUncheckedIndexedAccess, reading an array element or a record key
// gives T | undefined, because the index might be past the end. Plain strict
// mode assumes every index exists, which is how "Cannot read properties of
// undefined" reaches production.
//
// Check before you use it. Destructuring keeps that short:
//
//	const [first, second] = text.split(" ");
//	if (second === undefined) return undefined;
//
// Do not silence it with `!`. Each `!` is a promise that the value is there,
// and the compiler stops checking that promise.
//
// TODO:
//  1. Return undefined unless the line has exactly two parts and the path
//     starts with "/". The compiler will accept the code once you have
//     checked both parts.
/** Parses "GET /users/42" into its method and path. */
export function parseRequestLine(line: string): { method: string; path: string } | undefined {
	const [method, path, ...rest] = line.trim().split(/\s+/);
	if (method === undefined || path === undefined || rest.length > 0 || !path.startsWith("/")) return undefined;
	return { method: method.toUpperCase(), path };
}
