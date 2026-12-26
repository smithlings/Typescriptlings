import assert from "node:assert/strict";
import { test } from "node:test";
import { type Database, database, headStart, inUse, within } from "../../_kit/postgres.ts";
import { type Order, placeOrder } from "./orders.ts";

// Ada has the code A1 already.
const BAKERY = `
	CREATE TABLE orders (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, customer text NOT NULL);
	CREATE TABLE order_lines (
		order_id bigint NOT NULL REFERENCES orders,
		cake     text NOT NULL,
		pieces   int  NOT NULL CONSTRAINT at_least_one CHECK (pieces > 0)
	);
	CREATE TABLE pickup_codes (
		code     text CONSTRAINT code_is_free PRIMARY KEY CONSTRAINT capital_letters CHECK (code = upper(code)),
		order_id bigint NOT NULL REFERENCES orders
	);
	INSERT INTO orders (customer) VALUES ('Ada');
	INSERT INTO order_lines VALUES (1, 'plum cake', 2);
	INSERT INTO pickup_codes VALUES ('A1', 1);`;
const ADA = "Ada A1: 2 plum cake";

const BEN: Order = {
	customer: "Ben",
	lines: [
		{ cake: "cheese cake", pieces: 1 },
		{ cake: "apple pie", pieces: 12 },
	],
};
const bens = (code: string): string => `Ben ${code}: 12 apple pie, 1 cheese cake`;

/** Every order that the counter sees, with its code and its lines. */
async function stored(db: Pick<Database, "query">): Promise<string[]> {
	const rows = await db.query<{ line: string }>(`
		SELECT concat(customer, ' ', coalesce(code, 'WITHOUT A CODE'), ': ',
			(SELECT string_agg(pieces || ' ' || cake, ', ' ORDER BY cake) FROM order_lines WHERE order_id = orders.id)) AS line
		FROM orders LEFT JOIN pickup_codes ON order_id = orders.id ORDER BY customer`);
	return rows.map((r) => r.line);
}

/** Makes up these codes in turn, and says how many it was asked for. */
function codes(...all: string[]): { next: () => string; asked: () => number } {
	let n = 0;
	return { next: () => all[n++] ?? assert.fail(`asked for code number ${n}, and ${all.length} were enough`), asked: () => n };
}

test("an order is stored with its lines and its code", async (t) => {
	const db = await database(t, BAKERY);
	assert.equal(await placeOrder(db.pool(), BEN, codes("K7").next), "K7");
	assert.deepEqual(await stored(db), [ADA, bens("K7")]);
});

test("when a code is taken, the order gets the next one that is free", async (t) => {
	const db = await database(t, BAKERY);
	const pool = db.pool();
	assert.equal(await placeOrder(pool, BEN, codes("A1", "B2").next), "B2");
	assert.deepEqual(await stored(db), [ADA, bens("B2")]);
	const nine = Array.from({ length: 9 }, (_, i) => (i % 2 === 0 ? "A1" : "B2"));
	assert.equal(await placeOrder(pool, { customer: "Cleo", lines: [] }, codes(...nine, "C3").next), "C3", "the tenth code was free");
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
});

test("when ten codes are taken, nothing is stored, and the next order works", async (t) => {
	const db = await database(t, BAKERY);
	const pool = db.pool({ max: 1, connectionTimeoutMillis: 5000 });
	const taken = codes(...Array<string>(10).fill("A1"));
	await assert.rejects(placeOrder(pool, { customer: "Cleo", lines: [{ cake: "tart", pieces: 1 }] }, taken.next));
	assert.equal(taken.asked(), 10, "the number of codes it tried");
	assert.equal(await placeOrder(pool, BEN, codes("K7").next), "K7");
	assert.deepEqual(await stored(db), [ADA, bens("K7")], "Cleo's order failed, and Ben's came after it on the same connection");
});

test("an error in a line reaches the caller, and nothing is stored", async (t) => {
	const db = await database(t, BAKERY);
	const pool = db.pool({ max: 1, connectionTimeoutMillis: 5000 });
	const nothing = { customer: "Cleo", lines: [BEN.lines[0]!, { cake: "tart", pieces: 0 }] };
	await assert.rejects(placeOrder(pool, nothing, codes("K7").next), { constraint: "at_least_one" });
	assert.deepEqual(await stored(db), [ADA]);
	assert.equal(await placeOrder(pool, BEN, codes("K7").next), "K7", "the next order on the same connection");
	assert.deepEqual(await stored(db), [ADA, bens("K7")]);
});

test("another error of the code reaches the caller at once", async (t) => {
	const db = await database(t, BAKERY);
	const small = codes("k7", "K7");
	await assert.rejects(placeOrder(db.pool(), BEN, small.next), { constraint: "capital_letters" });
	assert.equal(small.asked(), 1, "the number of codes it tried");
	assert.deepEqual(await stored(db), [ADA]);
});

test("another order takes the same code at the same moment", async (t) => {
	const db = await database(t, BAKERY);
	const pool = db.pool();
	const other = await db.client();
	await other.query("BEGIN");
	await other.query("INSERT INTO orders (customer) VALUES ('Zoe')");
	await other.query("INSERT INTO pickup_codes SELECT 'K7', max(id) FROM orders");
	const order = placeOrder(pool, BEN, codes("K7", "L8").next);
	order.catch(() => {}); // it is awaited below
	await headStart(db, "exercise", order); // usually it waits to see what becomes of the other order
	await other.query("COMMIT");
	assert.equal(await within(20_000, order, "the other order was ready, and placeOrder was not, 20 seconds later"), "L8");
	assert.deepEqual(await stored(db), [ADA, bens("L8"), "Zoe K7: "]);
});

test("ten orders at the same time do not disturb each other", async (t) => {
	const db = await database(t, BAKERY);
	const pool = db.pool({ max: 2 });
	const orders = Array.from({ length: 10 }, async (_, i) => {
		const pieces = i % 2; // every second order is for no cake at all
		await placeOrder(pool, { customer: `customer ${i}`, lines: [{ cake: "tart", pieces }] }, codes(`T${i}`).next);
	});
	const results = await within(30_000, Promise.allSettled(orders), "ten orders on two connections were not ready after 30 seconds");
	const want = Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? "rejected" : "fulfilled"));
	assert.deepEqual(
		results.map((r) => r.status),
		want,
		"every second order was for no cake at all",
	);
	assert.deepEqual(await stored(db), [ADA, ...[1, 3, 5, 7, 9].map((i) => `customer ${i} T${i}: 1 tart`)]);
	assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
});

// The connection breaks before one of the statements. Each one has its turn.
test("nobody sees an order without its code", async (t) => {
	const db = await database(t, BAKERY);
	const eyes = db.pool({ application_name: "counter", max: 20 });
	const counter = { query: async <R>(sql: string) => (await eyes.query(sql)).rows as R[] };
	let ready = false;
	for (let n = 1; !ready; n++) {
		let seen = 0;
		const late: Promise<string[]>[] = [];
		const pool = db.pool({
			application_name: `bakery ${n}`,
			async before(sql) {
				const look = stored(counter);
				// When placeOrder has locked a table, the counter waits, and sees something later.
				if ((await headStart(db, "counter", look)).over)
					assert.deepEqual(await look, [ADA], `the counter looked just before the statement ${sql}`);
				else late.push(look);
				if (++seen === n)
					await db.query("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name = $1", [`bakery ${n}`]);
			},
		});
		const order = placeOrder(pool, BEN, codes("A1", "K7").next);
		ready = await order.then(
			() => true,
			(err) => {
				if (seen < n || err instanceof assert.AssertionError) throw err;
				return false;
			},
		);
		const want = ready ? [ADA, bens("K7")] : [ADA];
		assert.deepEqual(await stored(db), want, `the connection broke before statement ${n}`);
		// Between two tries of placeOrder there is only Ada, and that is right too.
		for (const saw of await Promise.all(late))
			if (saw.length > 1) assert.deepEqual(saw, want, "the counter had to wait, and this is what it saw then");
		assert.equal(inUse(pool), 0, "connections that did not go back to the pool");
	}
});
