// I AM NOT DONE

// Building SQL with a template literal lets the value rewrite the query. A
// name of  ' OR '1'='1  turns "WHERE name = '...'" into a condition that
// matches every row: SQL injection, still one of the most common ways data
// leaks. A placeholder sends the value separately from the SQL text, so it is
// only ever a value:
//
//	db.prepare("SELECT id FROM orders WHERE status = ?").all(status);
//
// Placeholders cannot stand for table or column names; pick those from a
// fixed list in your code.
//
// Done when: `customersNamed` returns the emails of customers with exactly that
// name, including names with a quote in them, and input shaped like SQL
// matches nothing.
import type { DatabaseSync } from "node:sqlite";

export function customersNamed(db: DatabaseSync, name: string): string[] {
	const rows = db.prepare(`SELECT email FROM customers WHERE name = '${name}' ORDER BY email`).all();
	return rows.map((row) => String(row["email"]));
}
