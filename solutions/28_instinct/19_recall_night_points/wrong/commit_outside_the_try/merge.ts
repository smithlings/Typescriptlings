// Wrong: when COMMIT fails, the transaction stays open
// Caught by: the database refuses one account at the end of the transaction
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	db.exec("BEGIN");
	let count = 0;
	try {
		const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
		const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
		const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
		for (const { old_id, new_id } of merges) {
			move.run(old_id ?? null, new_id ?? null);
			remove.run(old_id ?? null);
		}
		db.exec("DELETE FROM merges");
		count = merges.length;
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
	db.exec("COMMIT");
	return count;
}
