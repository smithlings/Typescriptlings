// Wrong: renames the columns in SQL and still casts, so nothing checks a value
// Caught by: rows become Products with the domain's field names
import type { DatabaseSync } from "node:sqlite";

export interface Product {
	id: number;
	name: string;
	priceCents: number;
	inStock: boolean;
}

const COLUMNS = "id, name, price_cents AS priceCents, in_stock AS inStock";

export function productsUnder(db: DatabaseSync, maxCents: number): Product[] {
	return db
		.prepare(`SELECT ${COLUMNS} FROM products WHERE price_cents <= ? ORDER BY price_cents`)
		.all(maxCents) as unknown as Product[];
}

export function findProduct(db: DatabaseSync, id: number): Product | undefined {
	return db.prepare(`SELECT ${COLUMNS} FROM products WHERE id = ?`).get(id) as Product | undefined;
}
