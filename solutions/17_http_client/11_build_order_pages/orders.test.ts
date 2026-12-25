import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { type TestContext, test } from "node:test";
import { type Order, orders } from "./orders.ts";

/** What the server answers to one cursor: a page, a status, or nothing at all. */
type Answer = { items: unknown; next_cursor?: unknown } | { status: number } | "silence";

/** The shop software on this machine. The first page has the cursor "". */
async function market(t: TestContext, pages: Record<string, Answer>) {
	const asked: string[] = [];
	const server = createServer((req, res) => {
		const url = new URL(req.url ?? "/", "http://market.example");
		const cursor = url.searchParams.get("cursor") ?? "";
		asked.push(cursor);
		// Nobody can work through more pages than there are, so a loop without an end stops here.
		const page = asked.length > 9 ? { status: 429 } : pages[cursor];
		if (page === "silence") return;
		if (url.pathname !== "/orders" || url.searchParams.get("since") !== "2026-11-28" || page === undefined) {
			res.writeHead(400).end("{}");
		} else if ("status" in page) res.writeHead(page.status).end("{}");
		else res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(page));
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.close();
		server.closeAllConnections();
	});
	return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, asked };
}

const raw = (id: number) => ({
	id,
	buyer: { name: `Buyer ${id}`, email: null },
	total_cents: id * 100,
	placed_at: "2026-11-28T09:14:00Z",
	gift_note: "Not before Friday, please",
});

async function all(base: string): Promise<Order[]> {
	const list: Order[] = [];
	for await (const order of orders(base, { since: "2026-11-28" })) list.push(order);
	return list;
}

const ids = async (base: string): Promise<number[]> => (await all(base)).map((order) => order.id);

test("one page of orders arrives as the market needs it", async (t) => {
	const { base } = await market(t, { "": { items: [raw(1), raw(2)], next_cursor: null } });
	assert.deepEqual(await all(base), [
		{ id: 1, buyer: "Buyer 1", totalCents: 100, placedAt: new Date("2026-11-28T09:14:00Z") },
		{ id: 2, buyer: "Buyer 2", totalCents: 200, placedAt: new Date("2026-11-28T09:14:00Z") },
	]);
});

test("the orders of all pages arrive in their order", async (t) => {
	const { base, asked } = await market(t, {
		"": { items: [raw(1), raw(2)], next_cursor: "b" },
		b: { items: [raw(3)], next_cursor: "c" },
		c: { items: [raw(4), raw(5)], next_cursor: null },
	});
	assert.deepEqual(await ids(base), [1, 2, 3, 4, 5]);
	assert.deepEqual(asked, ["", "b", "c"]);
});

test("an order without a gift note is fine, and so is a field that is new", async (t) => {
	const { gift_note, ...plain } = raw(1);
	const { base } = await market(t, { "": { items: [plain, { ...raw(2), gift_note: null, currency: "EUR" }], next_cursor: null } });
	assert.deepEqual(await ids(base), [1, 2], `gift_note is only sometimes there (${gift_note}), and API.md announces new fields`);
});

test("a cursor reaches the server as it was sent", async (t) => {
	const cursor = "MjAy+Ni0x/MQ==&since=é %2B";
	const { base, asked } = await market(t, {
		"": { items: [raw(1)], next_cursor: cursor },
		[cursor]: { items: [raw(2)], next_cursor: null },
	});
	const seen = await ids(base).catch((error: unknown) => error);
	assert.deepEqual(asked, ["", cursor]);
	assert.deepEqual(seen, [1, 2]);
});

test("a page whose orders are all cancelled does not hide the ones behind it", async (t) => {
	const { base } = await market(t, {
		"": { items: [raw(1)], next_cursor: "b" },
		b: { items: [], next_cursor: "c" },
		c: { items: [raw(9)], next_cursor: null },
	});
	assert.deepEqual(await ids(base), [1, 9]);
});

test("a loop that stops early does not ask for the next page", async (t) => {
	const { base, asked } = await market(t, {
		"": { items: [raw(1), raw(2)], next_cursor: "b" },
		b: { items: [raw(3)], next_cursor: null },
	});
	for await (const order of orders(base, { since: "2026-11-28" })) if (order.id === 2) break;
	await new Promise((resolve) => setImmediate(resolve));
	assert.deepEqual(asked, [""], "the loop has seen the orders 1 and 2, and both are on the first page");
});

test("a page that fails is an error and not the end of the list", async (t) => {
	const { base } = await market(t, { "": { items: [raw(1)], next_cursor: "b" }, b: { status: 503 } });
	const seen: number[] = [];
	await assert.rejects(async () => {
		for await (const order of orders(base, { since: "2026-11-28" })) seen.push(order.id);
	}, /503/);
	assert.deepEqual(seen, [1], "the first page was fine");
});

test("an answer that is not as promised is an error that names the field", async (t) => {
	const { total_cents, ...noTotal } = raw(1);
	const wrong: [string, Answer][] = [
		["items", { items: null, next_cursor: null }],
		["items", { items: [raw(1), null], next_cursor: null }],
		["next_cursor", { items: [raw(1)] }],
		["next_cursor", { items: [raw(1)], next_cursor: 7 }],
		["next_cursor", { items: [raw(1)], next_cursor: false }],
		["total_cents", { items: [{ ...noTotal, total: total_cents }], next_cursor: null }],
		["total_cents", { items: [{ ...raw(1), total_cents: "48.50" }], next_cursor: null }],
		["total_cents", { items: [{ ...raw(1), total_cents: 48.5 }], next_cursor: null }],
		["id", { items: [{ ...raw(1), id: null }], next_cursor: null }],
		["id", { items: [{ ...raw(1), id: "40213" }], next_cursor: null }],
		["buyer", { items: [{ ...raw(1), buyer: null }], next_cursor: null }],
		["buyer", { items: [{ ...raw(1), buyer: { email: "post@lumen.example" } }], next_cursor: null }],
		["placed_at", { items: [{ ...raw(1), placed_at: "last Friday" }], next_cursor: null }],
		["placed_at", { items: [{ ...raw(1), placed_at: null }], next_cursor: null }],
		["placed_at", { items: [{ ...raw(1), placed_at: true }], next_cursor: null }],
		["placed_at", { items: [{ ...raw(1), placed_at: 1764321240 }], next_cursor: null }],
	];
	for (const [field, page] of wrong) {
		const { base } = await market(t, { "": page });
		const got = await all(base).catch((error: unknown) => error);
		assert.ok(Error.isError(got), `${JSON.stringify(page)}: want an error, got ${JSON.stringify(got)}`);
		assert.match(
			got.message,
			new RegExp(`\\b${field}\\b`),
			`the message should name "${field}", but it is "${got.message}", for ${JSON.stringify(page)}`,
		);
	}
});

test("an empty text is a cursor like any other, and not the end of the list", async (t) => {
	// This server takes it for the first page, so the same page would come again and again.
	const { base } = await market(t, { "": { items: [raw(1)], next_cursor: "" } });
	await assert.rejects(ids(base), Error, "only null ends the list, and this one ended without a word");
});

test("a server that goes round in circles is an error", async (t) => {
	for (const second of ["b", "c"]) {
		const { base, asked } = await market(t, {
			"": { items: [raw(1)], next_cursor: "b" },
			b: { items: [raw(2)], next_cursor: second },
			c: { items: [raw(3)], next_cursor: "b" },
		});
		const seen: number[] = [];
		await assert.rejects(async () => {
			for await (const order of orders(base, { since: "2026-11-28" })) seen.push(order.id);
		}, Error);
		assert.deepEqual(seen.slice(0, 2), [1, 2], "the first two pages were fine");
		assert.ok(asked.length <= 4, `three pages exist, and ${asked.length} requests were sent: ${asked.join(", ")}`);
	}
});

test("a long circle is an error too", async (t) => {
	const { base, asked } = await market(t, {
		"": { items: [raw(1)], next_cursor: "b" },
		b: { items: [raw(2)], next_cursor: "c" },
		c: { items: [raw(3)], next_cursor: "d" },
		d: { items: [raw(4)], next_cursor: "b" },
	});
	await assert.rejects(ids(base), Error);
	assert.ok(asked.length <= 5, `four pages exist, and ${asked.length} requests were sent: ${asked.join(", ")}`);
});

test("a signal ends the loop between two orders of a page", async (t) => {
	for (const last of [1, 2, 3]) {
		const { base } = await market(t, { "": { items: [raw(1), raw(2), raw(3)], next_cursor: null } });
		const stop = new AbortController();
		const reason = new Error("the night is over");
		const seen: number[] = [];
		const run = async (): Promise<void> => {
			for await (const { id } of orders(base, { since: "2026-11-28", signal: stop.signal })) {
				seen.push(id);
				if (id === last) stop.abort(reason);
			}
		};
		assert.equal(await run().catch((error: unknown) => error), reason, `the signal aborted during order ${last} of 3`);
		assert.equal(seen.length, last);
	}
});

test("a signal that has aborted before the loop begins lets no request out", async (t) => {
	const { base, asked } = await market(t, { "": { items: [raw(1)], next_cursor: null } });
	const reason = new Error("the night is over");
	await assert.rejects(Array.fromAsync(orders(base, { since: "2026-11-28", signal: AbortSignal.abort(reason) })), reason);
	assert.deepEqual(asked, []);
});

test("a signal ends the loop while a page is on its way", { timeout: 10_000 }, async (t) => {
	const { base, asked } = await market(t, { "": { items: [raw(1)], next_cursor: "b" }, b: "silence" });
	const stop = new AbortController();
	const reason = new Error("the night is over");
	const list = orders(base, { since: "2026-11-28", signal: stop.signal });
	const soon = <T>(work: Promise<T>) =>
		Promise.race([work, new Promise<undefined>((resolve) => setTimeout(resolve, 2000, undefined).unref())]);
	assert.equal((await soon(list.next()))?.value?.id, 1, "the first order is there before the second page");
	const second = list.next();
	while (asked.length < 2) await new Promise((resolve) => setImmediate(resolve));
	stop.abort(reason);
	const outcome = await Promise.race([
		second.catch((error: unknown) => error),
		new Promise((resolve) => setTimeout(resolve, 2000, "still waiting").unref()),
	]);
	assert.equal(outcome, reason);
});
