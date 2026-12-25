// Wrong: the code handles null, and the type still says that it cannot happen
// Caught by: the type knows what the app sends
export interface Filters {
	town?: string;
	dogs?: boolean;
}

export interface Query extends Filters {
	page?: number;
	sort?: string;
}

export interface Search {
	page: number;
	order: string;
	filters: Filters;
}

export function readSearch({ page, sort, ...filters }: Query): Search {
	return { page: page ?? 1, order: sort ?? "price", filters };
}
