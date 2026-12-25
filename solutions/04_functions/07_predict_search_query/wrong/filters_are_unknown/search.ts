// Wrong: everything fits this type, and nobody can use a town that comes out of it
// Caught by: the type knows what the app sends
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
	filters: Record<string, unknown>;
}

export function readSearch({ page, sort, ...filters }: Query): Search {
	return { page: page ?? 1, order: sort ?? "price", filters };
}
