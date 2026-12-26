// Wrong: a town can be anything, so a number compiles
// Caught by: the type knows what the app sends
export interface Filters {
	town?: any;
	dogs?: any;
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

export function readSearch({ page, sort, ...filters }: Query): Search {
	return { page: page ?? 1, order: sort ?? "price", filters };
}
