// Sound: an error for one customer does not stop the others, and is thrown at the end
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
	const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
	const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
	const done = db.prepare("DELETE FROM merges WHERE old_id = ?");

	const errors: unknown[] = [];
	for (const { old_id, new_id } of merges) {
		try {
			db.exec("BEGIN");
			move.run(old_id ?? null, new_id ?? null);
			remove.run(old_id ?? null);
			done.run(old_id ?? null);
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			errors.push(err);
		}
	}
	if (errors.length > 0) throw errors[0];
	return merges.length;
}
