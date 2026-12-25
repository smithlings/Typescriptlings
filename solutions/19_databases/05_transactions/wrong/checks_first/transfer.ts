// Wrong: no transaction, only a check that the account exists before the debit
// Caught by: an error in the middle of a transfer changes nothing and reaches the caller
import type { DatabaseSync } from "node:sqlite";

export function transfer(db: DatabaseSync, from: number, to: number, cents: number): void {
	if (db.prepare("SELECT 1 FROM accounts WHERE id = ?").get(to) === undefined) throw new Error(`transfer: no account ${to}`);
		const debit = db.prepare("UPDATE accounts SET balance_cents = balance_cents - ? WHERE id = ?").run(cents, from);
		if (debit.changes === 0) throw new Error(`transfer: no account ${from}`);
		db.prepare("UPDATE accounts SET balance_cents = balance_cents + ? WHERE id = ?").run(cents, to);
}
