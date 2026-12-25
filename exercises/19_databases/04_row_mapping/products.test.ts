import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { findProduct, productsUnder } from "./products.ts";

/** A shop whose schema is as loose as SQLite allows. Each row is id, name, price_cents, in_stock. */
function shop(t: TestContext, rows: string): DatabaseSync {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price_cents INTEGER, in_stock INTEGER)");
	db.exec(`INSERT INTO products VALUES ${rows}`);
	return db;
}

test("rows become Products with the domain's field names", (t) => {
	const db = shop(t, "(1, 'Mug', 1200, 1), (2, 'Tee', 2500, 1), (3, 'Sticker', 300, 0)");
	assert.deepEqual(productsUnder(db, 1500), [
		{ id: 3, name: "Sticker", priceCents: 300, inStock: false },
		{ id: 1, name: "Mug", priceCents: 1200, inStock: true },
	]);
});

test("one product is found by its id", (t) => {
	const db = shop(t, "(1, 'Mug', 1200, 1), (3, 'Sticker', 0, 0)");
	assert.deepEqual(findProduct(db, 1), { id: 1, name: "Mug", priceCents: 1200, inStock: true });
	assert.deepEqual(findProduct(db, 3), { id: 3, name: "Sticker", priceCents: 0, inStock: false }, "a product that is free and sold out");
	assert.equal(findProduct(db, 9), undefined, "there is no product 9");
});

for (const [row, column] of [
	["(1, NULL, 100, 1)", "name"],
	["(1, 'Mug', 'free', 1)", "price_cents"],
	["(1, 'Mug', 12.5, 1)", "price_cents"],
	["(1, 'Mug', 100, NULL)", "in_stock"],
	["(1, 'Mug', 100, 'no')", "in_stock"],
	["(1, 'Mug', 100, 2)", "in_stock"],
] as const) {
	test(`the row ${row} is refused because of its ${column}`, (t) => {
		const db = shop(t, row);
		// SQLite sorts text after every number, so the list never sees the price 'free'.
		const reads = row.includes("'free'") ? [findProduct] : [findProduct, productsUnder];
		for (const read of reads) {
			let got: unknown;
			try {
				got = read(db, read === findProduct ? 1 : 500);
			} catch (err) {
				assert.ok(err instanceof TypeError, `${read.name} threw ${String(err)}, want a TypeError`);
				assert.match(err.message, new RegExp(column), `${read.name}'s error does not say which column is wrong`);
				continue;
			}
			assert.fail(`${read.name} passed the bad row on as ${JSON.stringify(got)}`);
		}
	});
}
