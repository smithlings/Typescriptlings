// Wrong: the list is emptied after the commit, and the next run wants accounts that are gone
// Caught by: the power fails at some moment, and the job is started again
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
	const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
	const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
	db.exec("BEGIN");
	try {
		for (const { old_id, new_id } of merges) {
			move.run(old_id ?? null, new_id ?? null);
			remove.run(old_id ?? null);
		}
		db.exec("COMMIT");
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
	db.exec("DELETE FROM merges");
	return merges.length;
}
