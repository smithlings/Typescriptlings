// Wrong: copies the two filters by name, and the next one is lost
// Caught by: a filter that the app got later is kept
export interface Filters {
	town?: string | null;
	dogs?: boolean | null;
}

export interface Query extends Filters {
	page?: number | null;
	sort?: string | null;
}

export interface Search {
	page: number;
	order: string;
	filters: Filters;
}

export function readSearch(query: Query): Search {
	const filters: Filters = {};
	if (query.town !== undefined) filters.town = query.town;
	if (query.dogs !== undefined) filters.dogs = query.dogs;
	return { page: query.page ?? 1, order: query.sort ?? "price", filters };
}
