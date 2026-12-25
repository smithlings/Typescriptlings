import assert from "node:assert/strict";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { assertCallers, assertNoEscapes } from "../../../runner/types.ts";
import { fetchConcerts } from "./concerts.ts";

/** The tests look at the answer from outside, so your own types do not have to be ready for them. */
type Envelope = { data?: unknown; error?: { code: string; message: string } | null; meta?: unknown };
const load = fetchConcerts as unknown as (base: string, page: number) => Promise<Envelope>;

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

/** What becomes of a body that comes with status 200. */
async function opened(t: TestContext, body: unknown, page = 1): Promise<Envelope> {
	const { base } = await office(t, (res) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body)));
	return load(base, page);
}

const lind = { id: 5120, title: "Ida Lind", starts_at: "2026-05-08T18:00:00Z", price: "38.50", sales: "OPEN", venue_id: 12 };
const free = { id: 5133, title: "Open rehearsal", starts_at: "2026-05-09T09:30:00Z", price: "0.00", sales: "SOLD_OUT", venue_id: 7 };

test("a page of concerts arrives in an envelope", async (t) => {
	const { base, asked } = await office(t, (res) =>
		res.end(JSON.stringify({ concerts: [lind, { ...free, poster: "a new field" }], next_page: 4, took_ms: 3 })),
	);
	assert.deepEqual(await load(base, 3), {
		data: [
			{ id: 5120, title: "Ida Lind", startsAt: new Date("2026-05-08T18:00:00Z"), cents: 3_850, sales: "open", venueId: 12 },
			{ id: 5133, title: "Open rehearsal", startsAt: new Date("2026-05-09T09:30:00Z"), cents: 0, sales: "sold out", venueId: 7 },
		],
		error: null,
		meta: { next: 4 },
	});
	assert.deepEqual(asked, ["/concerts?page=3"]);
});

test("the last page may be empty, and nothing comes after it", async (t) => {
	assert.deepEqual(await opened(t, { concerts: [], next_page: null }), { data: [], error: null, meta: { next: null } });
});

test("a price becomes the exact number of cents", async (t) => {
	const prices = ["19.99", "1.15", "4.35", "1200.00", "0.05"];
	const { data } = await opened(t, { concerts: prices.map((price) => ({ ...lind, price })), next_page: null });
	assert.ok(Array.isArray(data), `data is ${JSON.stringify(data)}`);
	assert.deepEqual(
		data.map((concert) => concert.cents),
		[1_999, 115, 435, 120_000, 5],
	);
});

test("a word for the sales that nobody knows yet is no error", async (t) => {
	const words = ["PRESALE", "open", "toString"];
	const { data } = await opened(t, { concerts: words.map((sales) => ({ ...lind, sales })), next_page: null });
	assert.ok(Array.isArray(data), `data is ${JSON.stringify(data)}`);
	assert.deepEqual(
		data.map((concert) => concert.sales),
		["other", "other", "other"],
	);
});

test("an answer that is not as promised is an error that names the field", async (t) => {
	const page = (change: object) => ({ concerts: [lind, { ...free, ...change }], next_page: null });
	const wrong: [place: string, body: unknown][] = [
		["concerts", { next_page: null }],
		["concerts", { concerts: { 0: lind }, next_page: null }],
		["next_page", { concerts: [lind] }],
		["next_page", { concerts: [lind], next_page: "2" }],
		["next_page", { concerts: [lind], next_page: 2.5 }],
		["concerts[1]", { concerts: [lind, null], next_page: null }],
		["concerts[1].id", page({ id: "5133" })],
		["concerts[1].id", page({ id: 5133.5 })],
		["concerts[1].title", page({ title: null })],
		["concerts[1].starts_at", page({ starts_at: undefined })],
		["concerts[1].starts_at", page({ starts_at: null })],
		["concerts[1].starts_at", page({ starts_at: "soon" })],
		["concerts[1].starts_at", page({ starts_at: "2026-05-09" })],
		["concerts[1].starts_at", page({ starts_at: "2026-05-09T09:30:00" })],
		["concerts[1].starts_at", page({ starts_at: "2026-02-30T09:30:00Z" })],
		["concerts[1].price", page({ price: undefined })],
		["concerts[1].price", page({ price: 38.5 })],
		["concerts[1].price", page({ price: "" })],
		["concerts[1].price", page({ price: "38,50" })],
		["concerts[1].price", page({ price: "38.5" })],
		["concerts[1].price", page({ price: "38.505" })],
		["concerts[1].price", page({ price: "-1.00" })],
		["concerts[1].sales", page({ sales: null })],
		["concerts[1].venue_id", page({ venue_id: undefined })],
		["concerts[1].venue_id", page({ venue_id: 7.5 })],
	];
	const problems: string[] = [];
	for (const [place, body] of wrong) {
		const sent = `${place} is wrong in ${JSON.stringify(body)}`;
		try {
			const { data, error, meta } = await opened(t, body);
			if (!error) problems.push(`${sent}\n  and the page got ${JSON.stringify(data)}`);
			else if (error.code !== "damaged" || !error.message.includes(place))
				problems.push(`${sent}\n  and the error is ${JSON.stringify(error)}`);
			else if (data !== null || meta !== null) problems.push(`${sent}\n  and data and meta are not null`);
		} catch (err) {
			problems.push(`${sent}\n  and the page got no envelope, because this was thrown: ${err}`);
		}
	}
	assert.ok(problems.length === 0, `${problems.length} of ${wrong.length} wrong answers. The first:\n${problems[0]}`);
});

const head = `import { fetchConcerts } from "./concerts.ts";
const result = await fetchConcerts("https://tickets.example", 1);
`;

test("a caller has to look at error first, and needs no cast after that", () =>
	assertCallers(import.meta.dirname, [
		{
			accepts: `${head}if (result.error === null) {
	const starts: Date[] = result.data.map((concert) => concert.startsAt);
	const next: number | null = result.meta.next;
	console.log(starts, next);
} else {
	const nothing: null = result.data;
	const noNext: null = result.meta;
	const message: string = result.error.message;
	console.log(nothing, noNext, message);
}`,
		},
		{ accepts: `${head}if (result.error) throw new Error(result.error.message);\nexport const count: number = result.data.length;` },
		{ refuses: `${head}export const count = result.data.length;`, at: "result.data.length", why: "Nobody has looked at error yet." },
		{ refuses: `${head}export const next = result.meta.next;`, at: "result.meta.next", why: "Only a page that worked has a next one." },
		{ refuses: `${head}export const message = result.error.message;`, at: "result.error.message" },
		{ refuses: `${head}if (result.error) console.log(result.data.length);`, at: "result.data.length" },
	]));

test("nothing silences the compiler", () => assertNoEscapes(import.meta.dirname, { why: "the page believes what the envelope says" }));
