// I AM NOT DONE

// node:sqlite ships with Node (Release Candidate in Node 26; see the README).
// You prepare a statement once and run it with values:
//
//	const stmt = db.prepare("SELECT plan FROM accounts WHERE id = ?");
//	stmt.get(id);   // the first row, or undefined
//	stmt.all();     // every row, as an array
//	stmt.run(...);  // INSERT, UPDATE, DELETE: { changes, lastInsertRowid }
//
// Each ? is filled by the matching argument, in order. A ? with no argument
// is bound to NULL, which matches nothing.
//
// TODO:
//  1. Pass the account id to get(), so the ? has a value.
import type { DatabaseSync } from "node:sqlite";

export function planOf(db: DatabaseSync, accountId: number): string | undefined {
	const row = db.prepare("SELECT plan FROM accounts WHERE id = ?").get();
	return typeof row?.["plan"] === "string" ? row["plan"] : undefined;
}
