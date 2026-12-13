// I AM NOT DONE

// A row is a Record<string, SQLOutputValue>: column names as the database
// spells them (price_cents), values that may be numbers, strings, bigints,
// bytes or null. Casting it to your type compiles and lies: the field names
// differ, and nothing checked the values.
//
// Map each row into your type in one function, checking as you go. A row
// that does not fit means the schema and the code disagree, which is a bug
// to surface, not a value to pass on:
//
//	function toProduct(row: Record<string, SQLOutputValue>): Product { ... }
//
// TODO:
//  1. Map rows with toProduct instead of casting them.
import type { DatabaseSync, SQLOutputValue } from "node:sqlite";

export interface Product {
	id: number;
	name: string;
	priceCents: number;
}

function toProduct(row: Record<string, SQLOutputValue>): Product {
	const { id, name, price_cents: priceCents } = row;
	if (typeof id !== "number" || typeof name !== "string" || typeof priceCents !== "number") {
		throw new TypeError(`products row does not match Product: ${JSON.stringify(row)}`);
	}
	return { id, name, priceCents };
}

export function productsUnder(db: DatabaseSync, maxCents: number): Product[] {
	return db
		.prepare("SELECT id, name, price_cents FROM products WHERE price_cents <= ? ORDER BY price_cents")
		.all(maxCents) as unknown as Product[];
}
