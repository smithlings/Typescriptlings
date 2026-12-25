// Wrong: commits in `finally`, so an error of the database keeps the half that was done
// Caught by: the database refuses one account at the DELETE
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
	const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
	const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
	const done = db.prepare("DELETE FROM merges WHERE old_id = ?");
	db.exec("BEGIN");
	try {
		for (const { old_id, new_id } of merges) {
			move.run(old_id ?? null, new_id ?? null);
			remove.run(old_id ?? null);
			done.run(old_id ?? null);
		}
	} finally {
		db.exec("COMMIT");
	}
	return merges.length;
}
