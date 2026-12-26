// A row is a Record<string, SQLOutputValue>: column names as the database
// spells them (price_cents), values that may be numbers, strings, bigints,
// bytes or null. Casting it to your type compiles, but it is wrong: the names
// differ, and nothing checked the values. SQLite makes that worse. It has no boolean,
// so a yes or no is stored as 1 or 0, and an INTEGER column accepts text.
//
// A row that does not fit your type means the schema and the code disagree.
// That is a bug to surface where the row is read, not a value to pass on:
//
//	function toOrder(row: Record<string, SQLOutputValue>): Order { ... }
//
// Done when: every row that is read becomes a checked `Product`:
//  - `productsUnder` returns them cheapest first.
//  - `findProduct` returns one, or undefined when no product has that id.
//  - Both throw a TypeError that names the column when a name is not text, a
//    price is not a whole number, or in_stock is not 0 or 1.
//    A text price never reaches `productsUnder`, because SQLite sorts text
//    after every number; `findProduct` has to catch it.
import type { DatabaseSync, SQLOutputValue } from "node:sqlite";

export interface Product {
	id: number;
	name: string;
	priceCents: number;
	inStock: boolean;
}

function toProduct(row: Record<string, SQLOutputValue>): Product {
	const { id, name, price_cents: priceCents, in_stock: inStock } = row;
	if (typeof id !== "number") throw new TypeError(`products.id is ${id}, want a number`);
	if (typeof name !== "string") throw new TypeError(`products.name is ${name} in product ${id}, want text`);
	if (typeof priceCents !== "number" || !Number.isInteger(priceCents)) {
		throw new TypeError(`products.price_cents is ${priceCents} in product ${id}, want a whole number`);
	}
	if (inStock !== 0 && inStock !== 1) throw new TypeError(`products.in_stock is ${inStock} in product ${id}, want 0 or 1`);
	return { id, name, priceCents, inStock: inStock === 1 };
}

export function productsUnder(db: DatabaseSync, maxCents: number): Product[] {
	return db
		.prepare("SELECT id, name, price_cents, in_stock FROM products WHERE price_cents <= ? ORDER BY price_cents")
		.all(maxCents)
		.map(toProduct);
}

export function findProduct(db: DatabaseSync, id: number): Product | undefined {
	const row = db.prepare("SELECT id, name, price_cents, in_stock FROM products WHERE id = ?").get(id);
	return row && toProduct(row);
}
