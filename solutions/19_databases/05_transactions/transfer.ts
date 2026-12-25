// Two statements that must both happen, such as taking money from one account
// and adding it to another, need a transaction. Without one, an error between
// them leaves the first change in place: the money is gone from one account
// and never arrives in the other.
//
//	db.exec("BEGIN");    // changes from here on are provisional
//	db.exec("COMMIT");   // keep them all
//	db.exec("ROLLBACK"); // undo them all
//
// The caller still needs to know a transfer failed, so the error must reach
// it after the database is put back.
//
// Done when: `transfer` moves the amount between two accounts, and on any
// error (a missing account, an overdraft, one the database raises) changes nothing, leaves no
// transaction open and still throws.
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
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}
