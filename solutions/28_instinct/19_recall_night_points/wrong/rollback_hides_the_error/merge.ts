// Wrong: if the database has rolled back by itself, the error of ROLLBACK replaces the real one
// Caught by: the database refuses one account at the DELETE, and has rolled back by itself, as it does with a full disk
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	db.exec("BEGIN");
	try {
		const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
		const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
		const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
		for (const { old_id, new_id } of merges) {
			move.run(old_id ?? null, new_id ?? null);
			remove.run(old_id ?? null);
		}
		db.exec("DELETE FROM merges");
		db.exec("COMMIT");
		return merges.length;
	} catch (err) {
		db.exec("ROLLBACK");
		throw err;
	}
}
