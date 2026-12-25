// Wrong: escapes the quotes by hand and still builds the SQL from the name
// Caught by: the name is sent apart from the SQL text
import type { DatabaseSync } from "node:sqlite";

export function customersNamed(db: DatabaseSync, name: string): string[] {
	const rows = db.prepare(`SELECT email FROM customers WHERE name = '${name.replaceAll("'", "''")}' ORDER BY email`).all();
	return rows.map((row) => String(row.email));
}
