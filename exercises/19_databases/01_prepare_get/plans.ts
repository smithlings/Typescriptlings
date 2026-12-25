// I AM NOT DONE

// node:sqlite ships with Node. If SQL is new to you, read the README of this
// chapter first: it shows the few statements that you need.
// A statement is prepared once and run with values, so the SQL text and the
// data travel separately:
//
//	const stmt = db.prepare("SELECT name FROM teams WHERE slug = ?");
//	stmt.get("acme"); // the first row, or undefined
//	stmt.all();       // every row, as an array
//	stmt.run(...);    // INSERT, UPDATE, DELETE: { changes, lastInsertRowid }
//
// Each ? is filled by the matching argument, in order.
//
// Done when: `planOf` returns the plan of the account with the given id, and
// undefined for an id that has no account.
import type { DatabaseSync } from "node:sqlite";

export function planOf(db: DatabaseSync, accountId: number): string | undefined {
	const row = db.prepare("SELECT plan FROM accounts WHERE id = ?").get();
	return typeof row?.["plan"] === "string" ? row["plan"] : undefined;
}
