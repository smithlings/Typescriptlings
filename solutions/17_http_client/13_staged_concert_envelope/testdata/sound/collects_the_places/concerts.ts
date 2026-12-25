// Sound: nothing is thrown on the way. A reader notes every wrong place, so the message names all of them at once
export interface Concert {
	id: number;
	title: string;
	startsAt: Date;
	cents: number;
	sales: "open" | "sold out" | "other";
	venueId: number;
}

type Code = "unreachable" | "busy" | "not_found" | "refused" | "damaged";
type Bad = { data: null; error: { code: Code; message: string }; meta: null };
type Envelope<Data, Meta> = { data: Data; error: null; meta: Meta } | Bad;
type Raw = { readonly [key: string]: unknown };

const again = (time: string): string => new Date(time).toISOString().replace(".000Z", "Z");

/** Collects the places that are wrong. A reader goes on with a stand-in, and in the end nobody gets to see it. */
class Reader {
	readonly wrong: string[] = [];
	#take<T>(value: unknown, place: string, fits: (value: unknown) => value is T, instead: T): T {
		if (fits(value)) return value;
		this.wrong.push(`${place} is ${JSON.stringify(value)}`);
		return instead;
	}
	object(value: unknown, place: string): Raw {
		return this.#take(value, place, (v): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v), {});
	}
	list(value: unknown, place: string): unknown[] {
		return this.#take(value, place, (v): v is unknown[] => Array.isArray(v), []);
	}
	number(value: unknown, place: string): number {
		return this.#take(value, place, (v): v is number => Number.isInteger(v), 0);
	}
	text(value: unknown, place: string, form = /^/): string {
		return this.#take(value, place, (v): v is string => typeof v === "string" && form.test(v), "");
	}
	time(value: unknown, place: string): Date {
		const form = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
		// Date turns 30 February into 2 March, so the text has to come out again as it went in.
		const real = (v: unknown): v is string => typeof v === "string" && form.test(v) && Date.parse(v) > 0 && again(v) === v;
		return new Date(this.#take(value, place, real, ""));
	}
	numberOrNull(value: unknown, place: string): number | null {
		return value === null ? null : this.number(value, place);
	}
}

const partnerCodes = new Map<unknown, Code>([
	["RATE_LIMITED", "busy"],
	["NOT_FOUND", "not_found"],
]);
const salesWords = new Map<string, Concert["sales"]>([
	["OPEN", "open"],
	["SOLD_OUT", "sold out"],
]);
const bad = (code: Code, message: string): Bad => ({ data: null, error: { code, message }, meta: null });

async function request<Data, Meta>(
	url: URL,
	signal: AbortSignal | undefined,
	read: (r: Reader, raw: Raw) => [Data, Meta],
): Promise<Envelope<Data, Meta>> {
	const got = await fetch(url, { signal: signal ?? null })
		.then(async (res) => ({ status: res.status, text: await res.text() }))
		.catch((err: unknown) => String(err));
	signal?.throwIfAborted();
	if (typeof got === "string") return bad("unreachable", got);
	let body: unknown;
	try {
		body = JSON.parse(got.text);
	} catch {
		return got.status < 400 ? bad("damaged", "the answer is no JSON") : bad("refused", `status ${got.status}`);
	}
	const r = new Reader();
	const raw = r.object(body, "the answer");
	const quiet = new Reader();
	const error = quiet.object(raw.error, "error");
	const message = quiet.text(error.message, "error.message");
	quiet.text(error.code, "error.code");
	if (quiet.wrong.length === 0) return bad(partnerCodes.get(error.code) ?? "refused", message);
	if (got.status >= 400) return bad("refused", `status ${got.status}`);
	const [data, meta] = read(r, raw);
	return r.wrong.length === 0 ? { data, error: null, meta } : bad("damaged", r.wrong.join(", "));
}

const checked = (n: number): number => {
	if (Number.isInteger(n) && n > 0) return n;
	throw new RangeError(`${n} is no whole number from 1`);
};

export const fetchConcerts = async (base: string, page: number, signal?: AbortSignal) =>
	request(new URL(`/concerts?page=${checked(page)}`, base), signal, (r, raw): [Concert[], { next: number | null }] => [
		r.list(raw.concerts, "concerts").map((item, i) => {
			const at = `concerts[${i}]`;
			const c = r.object(item, at);
			return {
				id: r.number(c.id, `${at}.id`),
				title: r.text(c.title, `${at}.title`),
				startsAt: r.time(c.starts_at, `${at}.starts_at`),
				cents: Math.round(Number(r.text(c.price, `${at}.price`, /^\d+\.\d\d$/)) * 100),
				sales: salesWords.get(r.text(c.sales, `${at}.sales`)) ?? "other",
				venueId: r.number(c.venue_id, `${at}.venue_id`),
			};
		}),
		{ next: r.numberOrNull(raw.next_page, "next_page") },
	]);

export const fetchVenue = async (base: string, id: number, signal?: AbortSignal) =>
	request(new URL(`/venues/${checked(id)}`, base), signal, (r, raw) => {
		const v = r.object(raw.venue, "venue");
		const data = {
			id: r.number(v.id, "venue.id"),
			name: r.text(v.name, "venue.name"),
			city: r.text(v.city, "venue.city"),
			seats: r.numberOrNull(v.seats, "venue.seats"),
		};
		return [data, null];
	});
