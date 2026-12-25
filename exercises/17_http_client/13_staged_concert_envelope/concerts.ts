// I AM NOT DONE

// This exercise grows in stages, like a feature after it ships. The runner shows
// the next stage's tests once this one passes. After each stage it prints how many
// lines and files you changed, next to the reference.
//
// The website of a town shows the concerts of a ticket office. API.md is what the ticket
// office has written about its answers. One Friday the page was gone, and the log said "Cannot
// read properties of undefined (reading 'map')". Since then the page wants an envelope:
//
//	{ data: [...], error: null, meta: { next: 2 } }       // it worked, and page 2 comes next
//	{ data: null, error: { code, message }, meta: null }  // it did not
//
// Done when: `fetchConcerts` passes the tests of every stage, and:
//  - `data` is a list of `Concert`, which stays as it is. Prices are cents. A word in `sales` that
//    API.md does not list is "other". `next` is null after the last page.
//  - the compiler lets a caller read `data` and `meta.next` once `error === null`, and not before.
//  - JSON that is not as in API.md is an error too, with the code "damaged". The message names the
//    field, such as "concerts[1].price". A text that is no JSON and all other troubles come in stage 2.
//  - your code has no `any`, no `as` and no `!`.
export interface Concert {
	id: number;
	title: string;
	startsAt: Date;
	cents: number;
	sales: "open" | "sold out" | "other";
	venueId: number;
}

/** One page of the concerts to come. The first page is 1. */
export async function fetchConcerts(base: string, page: number, signal?: AbortSignal) {
	const url = new URL("/concerts", base);
	url.searchParams.set("page", String(page));
	const res = await fetch(url, { signal: signal ?? null });
	const { concerts } = (await res.json()) as { concerts: Concert[] };
	return concerts;
}
