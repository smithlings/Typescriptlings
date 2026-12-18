// I AM NOT DONE

// An async generator (async function*) yields values that take time to
// arrive. The caller reads them with for await, and can break out early:
//
//	for await (const invoice of allInvoices(api)) {
//		if (invoice.overdue) { alert(invoice); break; }
//	}
//
// This is the shape for any cursor-paginated API: the caller sees one stream
// of items. The version below fetches every page before the caller sees the
// first item, so a search that stops on page 2 of 1000 makes 1000 requests.
//
// Done when: `allItems` yields every item of every `Page` in order, and a
// caller that stops early has caused no request past the page it stopped on.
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
