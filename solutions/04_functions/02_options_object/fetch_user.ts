// Positional booleans make call sites unreadable: fetchUser("42", true,
// false) says nothing. Past two parameters, or with any boolean, take an
// options object and destructure it, with defaults:
//
//	function connect({ host, port = 5432, ssl = true }: ConnectOptions) {}
//	connect({ host: "db.example.com", ssl: false });
//
// The call now names every choice, and adding an option later does not
// break existing callers.
//
// TODO:
//  1. Replace the positional booleans with an options object, defaulting
//     both to false. The test shows the call shape.
export interface FetchUserOptions {
	includeOrders?: boolean;
	bypassCache?: boolean;
}

export function describeFetch(id: string, { includeOrders = false, bypassCache = false }: FetchUserOptions = {}): string {
	const parts = [`GET /users/${id}`];
	if (includeOrders) parts.push("?include=orders");
	if (bypassCache) parts.push(" (no cache)");
	return parts.join("");
}
