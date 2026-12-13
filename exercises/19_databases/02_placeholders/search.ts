// I AM NOT DONE

// Building SQL with a template literal lets the value rewrite the query.
// A name of  ' OR '1'='1  turns "WHERE name = '...'" into a condition that
// matches every row: SQL injection, still one of the most common ways data
// leaks.
//
// A placeholder sends the value separately from the SQL text, so it is only
// ever a value:
//
//	db.prepare("SELECT * FROM users WHERE email = ?").get(email);
//
// Use placeholders for every value, including ones you think are safe.
// Placeholders cannot stand for table or column names; pick those from a
// fixed list in your code.
//
// TODO:
//  1. Pass name as a parameter instead of pasting it into the SQL.
import type { DatabaseSync } from "node:sqlite";

export function customersNamed(db: DatabaseSync, name: string): string[] {
	const rows = db.prepare(`SELECT email FROM customers WHERE name = '${name}' ORDER BY email`).all();
	return rows.map((row) => String(row["email"]));
}
