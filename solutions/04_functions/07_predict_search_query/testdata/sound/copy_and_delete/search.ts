// Sound: copies the query and deletes two fields from the copy. The whole query keeps a name, for a log line or an error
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
	const filters = { ...query };
	delete filters.page;
	delete filters.sort;
	return { page: query.page ?? 1, order: query.sort ?? "price", filters };
}
