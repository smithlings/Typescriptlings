import { DatabaseSync } from "node:sqlite";
import type { Child, Invoice } from "./invoices.ts";

/** The database of the nursery. Without a setting, as in the tests, it is an empty one in memory. */
export const db = new DatabaseSync(process.env.NURSERY_DB ?? ":memory:");

export interface Store {
	children(month: string): Child[];
	save(invoice: Invoice): void;
}

db.exec("CREATE TABLE IF NOT EXISTS numbers (last INTEGER NOT NULL) STRICT");
db.exec("INSERT INTO numbers (last) SELECT 0 WHERE NOT EXISTS (SELECT * FROM numbers)");

/** The next number for an invoice. The tax office wants them without a gap. */
export function nextNumber(): number {
	return Number(db.prepare("UPDATE numbers SET last = last + 1 RETURNING last").get()?.last);
}
