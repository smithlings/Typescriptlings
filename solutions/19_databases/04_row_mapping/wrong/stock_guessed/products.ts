// Wrong: reads anything but 1 as sold out
// Caught by: the row (1, 'Mug', 100, NULL) is refused because of its in_stock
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
