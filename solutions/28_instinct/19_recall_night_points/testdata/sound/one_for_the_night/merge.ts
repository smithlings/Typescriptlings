// Sound: one transaction for all customers, with three statements that work on whole tables
import type { DatabaseSync } from "node:sqlite";

export function mergeAccounts(db: DatabaseSync): number {
	db.exec("BEGIN IMMEDIATE");
	try {
		db.exec(`UPDATE accounts SET points = accounts.points + old.points
			FROM merges JOIN accounts AS old ON old.id = merges.old_id WHERE accounts.id = merges.new_id`);
		db.exec("DELETE FROM accounts WHERE id IN (SELECT old_id FROM merges)");
		const { changes } = db.prepare("DELETE FROM merges").run();
		db.exec("COMMIT");
		return Number(changes);
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}
