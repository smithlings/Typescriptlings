import assert from "node:assert/strict";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { assertCallers } from "../../../runner/types.ts";
import * as concerts from "./concerts.ts";

// Stage 3: a click on a concert opens the page of its venue. Write and export
// `fetchVenue(base, id, signal)`. API.md describes `GET /venues/12`.
//
// The page opens the same envelope. `data` is `{ id, name, city, seats }` as in API.md, and
// `meta` is always null, because a venue has no next page. The five codes and what is thrown
// are as in stage 2: an `id` that is no whole number from 1 is a RangeError as well. The places
// in a message begin with "venue", such as "venue.city".

type Envelope = { data?: unknown; error?: { code: string; message: string } | null; meta?: unknown };
type Load = (base: string, id: number, signal?: AbortSignal) => Promise<Envelope>;

// The cast lets this file compile before you have written the function.
const { fetchVenue } = concerts as unknown as { fetchVenue: Load };

/** The ticket office on this machine. It gives every request the same answer. */
async function office(t: TestContext, reply: (res: ServerResponse) => void) {
	const asked: string[] = [];
	const server = createServer((req, res) => {
		asked.push(req.url ?? "");
		reply(res);
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.close();
		server.closeAllConnections();
	});
	return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, asked };
}

const send = (status: number, body: unknown) => (res: ServerResponse) =>
	res.writeHead(status, { "content-type": "application/json" }).end(typeof body === "string" ? body : JSON.stringify(body));

const brewery = { id: 12, name: "Old Brewery", city: "Graz", seats: 640 };

test("stage 3: a venue arrives in the same envelope", async (t) => {
	const { base, asked } = await office(t, send(200, { venue: { ...brewery, bar: true } }));
	assert.deepEqual(await fetchVenue(base, 12), { data: brewery, error: null, meta: null });
	assert.deepEqual(asked, ["/venues/12"]);
	for (const seats of [null, 0]) {
		const hall = await office(t, send(200, { venue: { ...brewery, seats } }));
		assert.deepEqual((await fetchVenue(hall.base, 12)).data, { ...brewery, seats });
	}
});

test("stage 3: every trouble has the same code as before", async (t) => {
	const cases: [status: number, body: unknown, code: string, says: string][] = [
		[404, { error: { code: "NOT_FOUND", message: "No venue 12" } }, "not_found", "No venue 12"],
		[200, { error: { code: "RATE_LIMITED", message: "Ask again in a minute" } }, "busy", "Ask again in a minute"],
		[503, "<html>", "refused", "503"],
		[500, { venue: brewery }, "refused", "500"],
		[200, "<html>", "damaged", ""],
		[200, {}, "damaged", "venue"],
		[200, { venue: { ...brewery, city: undefined } }, "damaged", "venue.city"],
		[200, { venue: { ...brewery, seats: undefined } }, "damaged", "venue.seats"],
		[200, { venue: { ...brewery, seats: "640" } }, "damaged", "venue.seats"],
		[200, { venue: { ...brewery, id: null } }, "damaged", "venue.id"],
		[200, { venue: { ...brewery, id: 12.5 } }, "damaged", "venue.id"],
		[200, { venue: { ...brewery, name: 12 } }, "damaged", "venue.name"],
	];
	for (const [status, body, code, says] of cases) {
		const { base } = await office(t, send(status, body));
		const { data, error, meta } = await fetchVenue(base, 12);
		assert.deepEqual([data, error?.code, meta], [null, code, null], `the office sent ${status} with ${JSON.stringify(body)}`);
		assert.ok(error?.message.includes(says), `the message has no ${JSON.stringify(says)}: ${JSON.stringify(error?.message)}`);
	}
	const { base } = await office(t, (res) => res.destroy());
	assert.equal((await fetchVenue(base, 12)).error?.code, "unreachable");
});

test("stage 3: a wrong call and a signal still throw", { timeout: 10_000 }, async (t) => {
	const arrived = Promise.withResolvers<void>();
	const { base, asked } = await office(t, () => arrived.resolve());
	for (const id of [0, 1.5, Number.NaN]) await assert.rejects(async () => fetchVenue(base, id), RangeError, `id ${id}`);
	assert.deepEqual(asked, []);
	const stop = new AbortController();
	const reason = new Error("the visitor has left");
	const outcome = fetchVenue(base, 12, stop.signal).catch((err: unknown) => err);
	await arrived.promise;
	stop.abort(reason);
	assert.equal(await outcome, reason);
});

const head = `import * as office from "./concerts.ts";
const { fetchConcerts, fetchVenue } = office;
const base = "https://tickets.example";
const venue = await fetchVenue(base, 12);
`;

test("stage 3: a caller goes from a concert to its venue without a cast", () =>
	assertCallers(import.meta.dirname, [
		{
			accepts: `${head}export async function cities(page: number): Promise<string[]> {
	const concerts = await fetchConcerts(base, page);
	if (concerts.error !== null) return [concerts.error.code];
	const venues = await Promise.all(concerts.data.map((concert) => fetchVenue(base, concert.venueId)));
	return venues.map((one) => (one.error === null ? one.data.city : one.error.message));
}`,
		},
		{ accepts: `${head}if (venue.error === null) {\n\tconst seats: number | null = venue.data.seats;\n\tconsole.log(seats);\n}` },
		{ refuses: `${head}export const city = venue.data.city;`, at: "venue.data.city", why: "Nobody has looked at error yet." },
		{ refuses: `${head}if (venue.error === null) console.log(venue.meta.next);`, at: "venue.meta.next", why: "A venue has no next page." },
		{ refuses: `${head}if (venue.error === null) venue.data.seats.toFixed();`, at: "venue.data.seats", why: "Some venues have no seats." },
		{ refuses: `${head}export const later = venue.error?.code === "bussy";`, at: '"bussy"', why: "This is a typing mistake." },
	]));
