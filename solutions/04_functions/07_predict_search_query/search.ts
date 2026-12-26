// A site for holiday homes reads what people search for. One line takes the query
// apart: `page`, the order, and all the rest as filters.
//
//	const { name: label = "?", ...others } = dish;
//
// takes `name` out of `dish` and calls it `label`. `others` is a new object with the
// fields that are left.
//
// The web page leaves out what nobody filled in, and all is well. Since May there
// is an app. It sends every field each time, with null for what nobody filled in, and
// its users see an empty list.
//
// Done when: `readSearch` takes the queries of the web page and of the app, and the
// type `Query` allows both. In the result:
//  - `page` is 1 and `order` is "price" when nobody chose one, in either way.
//  - page 0 is the page with the map, and stays 0.
//  - `filters` has all other fields as they were sent, new ones and null as well, and neither
//    `page` nor `sort`. Its type says that a filter can be null, because the code that
//    searches has to look for it.
//  - the query that was passed in is unchanged.
export interface Filters {
	town?: string | null;
	dogs?: boolean | null;
}

/** `extends Filters`: the fields of `Filters`, and these. */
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
