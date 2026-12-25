import type { DatabaseSync } from "node:sqlite";

function addInvoice(db: DatabaseSync, customer: string, cents: number): number {
	const row = db.prepare("SELECT coalesce(max(number), 0) + 1 AS next FROM invoices").get();
	const next = Number(row?.next);
	db.prepare("INSERT INTO invoices (number, customer, cents) VALUES (?, ?, ?)").run(next, customer, cents);
	return next;
}

export { addInvoice };
