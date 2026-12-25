// I AM NOT DONE

// The craft market sells for two hundred small workshops. Each night it reads the
// new orders from its shop software and prints the packing lists. API.md is what
// the maker of that software has written about the address.
//
// Done when: `orders(base, options)` gives every `Order` from `since` on, page after
// page, for a `for await` loop, and
//  - the next page is asked for only when the loop has used up the one before
//  - what comes from the server is checked. An answer that is not as API.md says is
//    an Error that names the field, such as "total_cents", or "buyer" if the buyer
//    or their name is missing
//  - a status that is no success is an Error with that status in its message
//  - a server that sends a cursor for the second time would go round in circles, and
//    that is an Error too
//  - when `signal` aborts, the loop ends with the signal's reason, also between two
//    orders of a page, after the last order of all, and while a page is on its way
export interface Order {
	id: number;
	/** The name of the buyer. */
	buyer: string;
	totalCents: number;
	placedAt: Date;
}

export interface Options {
	/** The first day, such as "2026-11-28". */
	since: string;
	signal?: AbortSignal;
}

export async function* orders(base: string, { since, signal }: Options): AsyncGenerator<Order, void, undefined> {
	throw new Error(`orders is not written yet (${base}, ${since}, ${signal?.aborted})`);
}
