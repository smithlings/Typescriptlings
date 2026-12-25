// Wrong: does all three things for one customer after the other, and the job can still stop between them
// Caught by: the power fails at some moment, and the job is started again
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
	const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
	const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
	const done = db.prepare("DELETE FROM merges WHERE old_id = ?");
	for (const { old_id, new_id } of merges) {
		move.run(old_id ?? null, new_id ?? null);
		remove.run(old_id ?? null);
		done.run(old_id ?? null);
	}
	return merges.length;
}
