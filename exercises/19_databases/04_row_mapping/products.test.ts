import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { type TestContext, test } from "node:test";
import { productsUnder } from "./products.ts";

test("rows become Products with the domain's field names", (t: TestContext) => {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price_cents INTEGER NOT NULL)");
	db.exec("INSERT INTO products VALUES (1, 'Mug', 1200), (2, 'Tee', 2500), (3, 'Sticker', 300)");
	assert.deepEqual(productsUnder(db, 1500), [
		{ id: 3, name: "Sticker", priceCents: 300 },
		{ id: 1, name: "Mug", priceCents: 1200 },
	]);
});

test("a row that does not fit is an error, not a half-filled Product", (t: TestContext) => {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	db.exec("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price_cents INTEGER NOT NULL)");
	db.exec("INSERT INTO products VALUES (1, NULL, 100)");
	assert.throws(() => productsUnder(db, 500), TypeError);
});
