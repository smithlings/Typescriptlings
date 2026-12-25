// Wrong: a 503 whose body breaks off is refused
// Caught by: stage 2: without a whole answer the office is unreachable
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
	seats: number | null;
}
export type Code = "unreachable" | "busy" | "not_found" | "refused" | "damaged";
export interface Problem {
	code: Code;
	message: string;
}
export type Envelope<T, M> = { data: T; error: null; meta: M } | { data: null; error: Problem; meta: null };

class OfficeError extends Error {
	readonly code: Code;
	constructor(code: Code, message: string, options?: ErrorOptions) {
		super(message, options);
		this.code = code;
	}
}
const damaged = (place: string, wanted: string): OfficeError => new OfficeError("damaged", `${place} is not ${wanted}`);

function record(value: unknown, place: string): Map<string, unknown> {
	if (typeof value !== "object" || value === null || Array.isArray(value)) throw damaged(place, "an object");
	return new Map(Object.entries(value));
}
function whole(value: unknown, place: string): number {
	if (typeof value !== "number" || !Number.isSafeInteger(value)) throw damaged(place, "a whole number");
	return value;
}
function text(value: unknown, place: string): string {
	if (typeof value !== "string") throw damaged(place, "a text");
	return value;
}
function time(value: unknown, place: string): Date {
	const written = text(value, place);
	const date = new Date(written);
	if (Number.isNaN(date.getTime()) || date.toISOString().replace(".000Z", "Z") !== written) throw damaged(place, "a time in UTC");
	return date;
}
function cents(value: unknown, place: string): number {
	const [, euros, rest] = /^(\d+)\.(\d\d)$/.exec(text(value, place)) ?? [];
	if (euros === undefined || rest === undefined) throw damaged(place, "a price");
	return Number(euros + rest);
}
const orNull = <T>(value: unknown, place: string, read: (value: unknown, place: string) => T): T | null =>
	value === null ? null : read(value, place);

function concert(value: unknown, i: number): Concert {
	const place = `concerts[${i}]`;
	const row = record(value, place);
	const sales = text(row.get("sales"), `${place}.sales`);
	return {
		id: whole(row.get("id"), `${place}.id`),
		title: text(row.get("title"), `${place}.title`),
		startsAt: time(row.get("starts_at"), `${place}.starts_at`),
		cents: cents(row.get("price"), `${place}.price`),
		sales: sales === "OPEN" ? "open" : sales === "SOLD_OUT" ? "sold out" : "other",
		venueId: whole(row.get("venue_id"), `${place}.venue_id`),
	};
}

function officeError(body: unknown): OfficeError | undefined {
	if (typeof body !== "object" || body === null || !("error" in body)) return undefined;
	const { error } = body;
	if (typeof error !== "object" || error === null || !("code" in error) || !("message" in error)) return undefined;
	const { code, message } = error;
	if (typeof code !== "string" || typeof message !== "string") return undefined;
	return new OfficeError(code === "RATE_LIMITED" ? "busy" : code === "NOT_FOUND" ? "not_found" : "refused", message);
}

async function ask<T, M>(url: URL, signal: AbortSignal | undefined, read: (body: Map<string, unknown>) => [T, M]): Promise<Envelope<T, M>> {
	try {
		const { status, written } = await receive(url, signal);
		const body = parse(written);
		const said = officeError(body);
		if (said) throw said;
		if (status >= 400) throw new OfficeError("refused", `the office answered with status ${status}`);
		const [data, meta] = read(record(body, "the answer"));
		return { data, error: null, meta };
	} catch (err) {
		if (!(err instanceof OfficeError)) throw err;
		return { data: null, error: { code: err.code, message: err.message }, meta: null };
	}
}
async function receive(url: URL, signal: AbortSignal | undefined): Promise<{ status: number; written: string }> {
	try {
		const res = await fetch(url, { signal: signal ?? null });
		if (!res.ok) {
			const written = await res.text().catch(() => "");
			signal?.throwIfAborted();
			return { status: res.status, written };
		}
		return { status: res.status, written: await res.text() };
	} catch (err) {
		signal?.throwIfAborted();
		throw new OfficeError("unreachable", "no whole answer came", { cause: err });
	}
}
function parse(written: string): unknown {
	try {
		return JSON.parse(written);
	} catch {
		return undefined;
	}
}
function mustBeWhole(n: number, what: string): void {
	if (!Number.isSafeInteger(n) || n < 1) throw new RangeError(`${what} is ${n}, and it has to be a whole number from 1`);
}

/** One page of the concerts to come. The first page is 1. */
export async function fetchConcerts(base: string, page: number, signal?: AbortSignal): Promise<Envelope<Concert[], { next: number | null }>> {
	mustBeWhole(page, "page");
	const url = new URL("/concerts", base);
	url.searchParams.set("page", String(page));
	return ask(url, signal, (body) => {
		const rows = body.get("concerts");
		if (!Array.isArray(rows)) throw damaged("concerts", "a list");
		return [rows.map(concert), { next: orNull(body.get("next_page"), "next_page", whole) }];
	});
}
export async function fetchVenue(base: string, id: number, signal?: AbortSignal): Promise<Envelope<Venue, null>> {
	mustBeWhole(id, "id");
	return ask(new URL(`/venues/${id}`, base), signal, (body) => {
		const venue = record(body.get("venue"), "venue");
		return [
			{
				id: whole(venue.get("id"), "venue.id"),
				name: text(venue.get("name"), "venue.name"),
				city: text(venue.get("city"), "venue.city"),
				seats: orNull(venue.get("seats"), "venue.seats", whole),
			},
			null,
		];
	});
}
