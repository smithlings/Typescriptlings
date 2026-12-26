import { DatabaseSync } from "node:sqlite";
import type { Child, Invoice } from "./invoices.ts";

/** The database of the nursery. Without a setting, as in the tests, it is an empty one in memory. */
export const db = new DatabaseSync(process.env.NURSERY_DB ?? ":memory:");

export interface Store {
	children(month: string): Child[];
	save(invoice: Invoice): void;
}
