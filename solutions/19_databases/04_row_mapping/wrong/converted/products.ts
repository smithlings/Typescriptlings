// Wrong: converts every value instead of checking it, so NULL becomes the name "null"
// Caught by: the row (1, NULL, 100, 1) is refused because of its name
import type { DatabaseSync, SQLOutputValue } from "node:sqlite";

export interface Product {
	id: number;
	name: string;
	priceCents: number;
	inStock: boolean;
}

function toProduct(row: Record<string, SQLOutputValue>): Product {
	return { id: Number(row.id), name: String(row.name), priceCents: Number(row.price_cents), inStock: Boolean(row.in_stock) };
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
