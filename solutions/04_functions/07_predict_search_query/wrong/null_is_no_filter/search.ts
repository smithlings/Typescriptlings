// Wrong: filters that hold null are left out
// Caught by: the app sends null for what nobody filled in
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

export function readSearch({ page, sort, ...rest }: Query): Search {
	const filters: Filters = Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== null));
	return { page: page ?? 1, order: sort ?? "price", filters };
}
