// Wrong: ignores bypassCache when includeOrders is set
// Caught by: both options can be set in one call
export interface FetchUserOptions {
	includeOrders?: boolean;
	bypassCache?: boolean;
}

export function describeFetch(id: string, { includeOrders = false, bypassCache = false }: FetchUserOptions = {}): string {
	const parts = [`GET /users/${id}`];
	if (includeOrders) parts.push("?include=orders");
	else if (bypassCache) parts.push(" (no cache)");
	return parts.join("");
}
