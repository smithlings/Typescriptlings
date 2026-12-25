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

export interface Venue {
	id: number;
	name: string;
	city: string;
	/** Null if there are no seats. */
	seats: number | null;
}

/** What a caller can do about it decides the code. */
export type Code = "unreachable" | "busy" | "not_found" | "refused" | "damaged";

export interface Problem {
	code: Code;
	message: string;
}

interface Failure {
	data: null;
	error: Problem;
	meta: null;
}

/** `error` tells the two cases apart, for the reader and for the compiler. */
export type Result<Data, Meta = null> = { data: Data; error: null; meta: Meta } | Failure;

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

function readPage(body: Fields) {
	const { concerts, next_page: next } = body;
	if (!Array.isArray(concerts)) return fail("concerts", "a list", concerts);
	return {
		data: concerts.map((concert, i) => readConcert(concert, `concerts[${i}]`)),
		meta: { next: next === null ? null : whole(next, "next_page") },
	};
}

function readVenue(body: Fields) {
	const raw = fields(body.venue, "venue");
	const { seats } = raw;
	const data: Venue = {
		id: whole(raw.id, "venue.id"),
		name: text(raw.name, "venue.name"),
		city: text(raw.city, "venue.city"),
		seats: seats === null ? null : whole(seats, "venue.seats"),
	};
	return { data, meta: null };
}

function codeOf(code: string): Code {
	switch (code) {
		case "RATE_LIMITED":
			return "busy";
		case "NOT_FOUND":
			return "not_found";
		default:
			return "refused";
	}
}

/** Undefined if the text is no JSON. No JSON text gives undefined, so the two cannot be mixed up. */
function parse(body: string): unknown {
	try {
		return JSON.parse(body);
	} catch {
		return undefined;
	}
}

const failure = (code: Code, message: string): Failure => ({
	data: null,
	error: { code, message },
	meta: null,
});

/** Every request goes through here. `read` takes the answer apart, and knows nothing about the network. */
async function ask<Data, Meta>(
	url: URL,
	signal: AbortSignal | undefined,
	read: (body: Fields) => { data: Data; meta: Meta },
): Promise<Result<Data, Meta>> {
	let res: Response;
	let answer: string;
	try {
		res = await fetch(url, { signal: signal ?? null });
		answer = await res.text();
	} catch (cause) {
		signal?.throwIfAborted();
		return failure("unreachable", `no whole answer from ${url.host}: ${cause}`);
	}
	const body = parse(answer);
	const said = isObject(body) ? body.error : undefined;
	if (isObject(said) && typeof said.code === "string" && typeof said.message === "string") {
		return failure(codeOf(said.code), `${said.code}: ${said.message}`);
	}
	if (res.status >= 400) return failure("refused", `status ${res.status} from ${url}`);
	try {
		return { ...read(isObject(body) ? body : fail("the answer", "an object", answer.slice(0, 60))), error: null };
	} catch (err) {
		if (err instanceof Damaged) return failure("damaged", err.message);
		throw err;
	}
}

function fromOne(what: string, value: number): string {
	if (!Number.isInteger(value) || value < 1) throw new RangeError(`${what} is a whole number from 1, got ${value}`);
	return String(value);
}

/** One page of the concerts to come. The first page is 1. A signal that aborts, or a wrong argument, throws. */
export async function fetchConcerts(base: string, page: number, signal?: AbortSignal): Promise<Result<Concert[], { next: number | null }>> {
	const url = new URL("/concerts", base);
	url.searchParams.set("page", fromOne("a page", page));
	return ask(url, signal, readPage);
}

/** The place where a concert is. Throws like `fetchConcerts`. */
export async function fetchVenue(base: string, id: number, signal?: AbortSignal): Promise<Result<Venue>> {
	return ask(new URL(`/venues/${fromOne("an id", id)}`, base), signal, readVenue);
}
