// Wrong: delete takes the fields out of the object of the caller
// Caught by: the query stays as it was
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
	const { page, sort } = query;
	delete query.page;
	delete query.sort;
	return { page: page ?? 1, order: sort ?? "price", filters: query };
}
