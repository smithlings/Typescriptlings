// A bookshop has bought another one, and many customers now have two accounts. Each night a job goes
// through the table `merges`: the points of the old account go to the new one, and the old account is
// deleted. No account is in the table twice, every account in it exists, and `points` is never NULL.
//
// On Tuesday at 2:14 the power failed in the middle of the job. In the morning somebody started it
// again, and it finished without an error. Since then customers write that they have too many
// points. It is always exactly the number from their old account, a second time.
//
// Done when: `mergeAccounts` can be stopped at any moment, by a power cut or by an error of the
// database. After it has run once more:
//  - each customer has the points of both accounts, once.
//  - the old accounts and the rows in `merges` are gone.
// It returns how many old accounts it merged in this run. An error of the database reaches
// the caller, and the connection can be used again afterwards.
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	const merges = db.prepare("SELECT old_id, new_id FROM merges ORDER BY old_id").all();
	const move = db.prepare("UPDATE accounts SET points = points + (SELECT points FROM accounts WHERE id = ?) WHERE id = ?");
	const remove = db.prepare("DELETE FROM accounts WHERE id = ?");
	const done = db.prepare("DELETE FROM merges WHERE old_id = ?");

	for (const { old_id, new_id } of merges) {
		db.exec("BEGIN");
		try {
			move.run(old_id ?? null, new_id ?? null);
			remove.run(old_id ?? null);
			done.run(old_id ?? null);
			db.exec("COMMIT");
		} catch (err) {
			if (db.isTransaction) db.exec("ROLLBACK");
			throw err;
		}
	}
	return merges.length;
}
