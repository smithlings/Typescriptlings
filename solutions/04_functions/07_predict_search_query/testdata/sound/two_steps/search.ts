// Sound: takes the query apart in the first line of the body, so the list of parameters stays short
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
	const { page = 1, sort = "price", ...filters } = query;
	return { page: page ?? 1, order: sort ?? "price", filters };
}
