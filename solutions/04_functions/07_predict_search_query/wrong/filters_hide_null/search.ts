// Wrong: a cast says that a filter is never null, so nobody looks for it
// Caught by: the type knows what the app sends
export interface Filters {
	town?: string;
	dogs?: boolean;
}
export interface Query {
	page?: number | null;
	sort?: string | null;
	town?: string | null;
	dogs?: boolean | null;
}
export interface Search {
	page: number;
	order: string;
	filters: Filters;
}
export function readSearch({ page, sort, ...filters }: Query): Search {
	return { page: page ?? 1, order: sort ?? "price", filters: filters as Filters };
}
