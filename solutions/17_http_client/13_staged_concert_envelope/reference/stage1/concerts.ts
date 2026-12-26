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

export interface Problem {
	code: "damaged";
	message: string;
}

/** `error` tells the two cases apart, for the reader and for the compiler. */
export type Result = { data: Concert[]; error: null; meta: { next: number | null } } | { data: null; error: Problem; meta: null };

type Fields = Partial<Record<string, unknown>>;

const isObject = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

/** An answer that is not as in API.md. It never leaves this file. */
class Damaged extends Error {}

function fail(place: string, wanted: string, value: unknown): never {
	throw new Damaged(`${place}: expected ${wanted}, got ${JSON.stringify(value)}`);
}

const fields = (value: unknown, place: string): Fields => (isObject(value) ? value : fail(place, "an object", value));

const text = (value: unknown, place: string): string => (typeof value === "string" ? value : fail(place, "a text", value));

const whole = (value: unknown, place: string): number =>
	typeof value === "number" && Number.isInteger(value) ? value : fail(place, "a whole number", value);

function cents(value: unknown, place: string): number {
	const price = text(value, place);
	return /^\d+\.\d\d$/.test(price) ? Number(price.replace(".", "")) : fail(place, "a price such as 38.50", value);
}

function time(value: unknown, place: string): Date {
	const at = new Date(text(value, place));
	const same = !Number.isNaN(at.getTime()) && at.toISOString().replace(".000Z", "Z") === value;
	return same ? at : fail(place, "a time such as 2026-05-08T18:00:00Z", value);
}

function sales(value: unknown, place: string): Concert["sales"] {
	switch (text(value, place)) {
		case "OPEN":
			return "open";
		case "SOLD_OUT":
			return "sold out";
		default:
			return "other";
	}
}

function readConcert(value: unknown, place: string): Concert {
	const raw = fields(value, place);
	return {
		id: whole(raw.id, `${place}.id`),
		title: text(raw.title, `${place}.title`),
		startsAt: time(raw.starts_at, `${place}.starts_at`),
		cents: cents(raw.price, `${place}.price`),
		sales: sales(raw.sales, `${place}.sales`),
		venueId: whole(raw.venue_id, `${place}.venue_id`),
	};
}

function readPage(value: unknown) {
	const body = fields(value, "the answer");
	const { concerts, next_page: next } = body;
	if (!Array.isArray(concerts)) return fail("concerts", "a list", concerts);
	return {
		data: concerts.map((concert, i) => readConcert(concert, `concerts[${i}]`)),
		meta: { next: next === null ? null : whole(next, "next_page") },
	};
}

/** One page of the concerts to come. The first page is 1. */
export async function fetchConcerts(base: string, page: number, signal?: AbortSignal): Promise<Result> {
	const url = new URL("/concerts", base);
	url.searchParams.set("page", String(page));
	const res = await fetch(url, { signal: signal ?? null });
	const body: unknown = await res.json();
	try {
		return { ...readPage(body), error: null };
	} catch (err) {
		if (err instanceof Damaged) return { data: null, error: { code: "damaged", message: err.message }, meta: null };
		throw err;
	}
}
