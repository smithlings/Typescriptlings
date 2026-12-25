// Positional booleans make call sites unreadable: fetchUser("42", true, false)
// says nothing. Past two parameters, or with any boolean, take one object
// whose fields name each choice:
//
//	function connect({ host, port = 5432 }: ConnectOptions) {}
//	connect({ host: "db.example.com" });
//
// The braces take the fields out of the object, and 5432 is for a port that was
// left out. The call now names every choice, and adding an option later does
// not break existing callers.
//
// TODO:
//  1. Read the call shape in the test.
//  2. Change the parameters to match it; both options default to off.
//
// Done when: `describeFetch` can be called with just an id, or with an id and
// any of the options, both at once included.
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
