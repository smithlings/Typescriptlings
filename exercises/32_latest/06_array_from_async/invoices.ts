// I AM NOT DONE

// An async iterable (an async generator, a paginated API client, a stream)
// cannot go through Array.from: it hands out promises, one at a time.
// Array.fromAsync awaits each value and gives you the array:
//
//	const rows = await Array.fromAsync(cursor);
//
// It holds everything in memory, so use it only when the result is bounded.
// To process an unbounded source as it arrives, use for await...of instead.
//
// Done when: `allInvoices` returns every `Invoice` from every page, in order.
export interface Invoice {
	id: string;
	totalCents: number;
}

/** Every invoice from a paginated API, which yields one page at a time. */
export async function allInvoices(pages: AsyncIterable<Invoice[]>): Promise<Invoice[]> {
	return Array.from(pages).flat();
}
