// I AM NOT DONE

// An async generator (async function*) yields values that take time to
// arrive. The caller reads them with for await, and can break out early:
//
//	for await (const invoice of allInvoices(api)) {
//		if (invoice.overdue) { alert(invoice); break; }
//	}
//
// This is the shape for any cursor-paginated API. The caller sees one stream
// of items, and pages are fetched only as the loop reaches them, so breaking
// early saves the remaining requests.
//
// TODO:
//  1. Yield each item as its page arrives, and fetch the next page only when
//     the caller asks for more.
export interface Page<T> {
	items: T[];
	nextCursor: string | null;
}

export async function* allItems<T>(fetchPage: (cursor: string | null) => Promise<Page<T>>): AsyncGenerator<T> {
	const all: T[] = [];
	let cursor: string | null = null;
	do {
		const page: Page<T> = await fetchPage(cursor);
		all.push(...page.items);
		cursor = page.nextCursor;
	} while (cursor !== null);
	yield* all;
}
