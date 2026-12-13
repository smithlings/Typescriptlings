// Two statements that must both happen, such as taking money from one
// account and adding it to another, need a transaction. Without one, an
// error between them leaves the first change in place: the money is gone
// from one account and never arrives in the other.
//
//	db.exec("BEGIN");
//	try {
//		...;
//		db.exec("COMMIT");
//	} catch (err) {
//		db.exec("ROLLBACK");
//		throw err;
//	}
//
// Rethrow after the rollback: the caller still needs to know it failed.
//
// TODO:
//  1. Run both updates in one transaction, rolling back on any error.
import type { DatabaseSync } from "node:sqlite";

export function transfer(db: DatabaseSync, from: number, to: number, cents: number): void {
	db.exec("BEGIN");
	try {
		const debit = db.prepare("UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?").run(cents, from);
		if (debit.changes === 0) throw new Error(`transfer: no account ${from}`);
		const credit = db.prepare("UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?").run(cents, to);
		if (credit.changes === 0) throw new Error(`transfer: no account ${to}`);
		db.exec("COMMIT");
	} catch (err) {
		db.exec("ROLLBACK");
		throw err;
	}
}
