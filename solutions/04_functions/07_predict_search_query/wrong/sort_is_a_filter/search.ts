// Wrong: sort is read but not taken out of the filters
// Caught by: what somebody chose wins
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

export function readSearch({ page, ...filters }: Query): Search {
	return { page: page ?? 1, order: (filters as Query).sort ?? "price", filters };
}
