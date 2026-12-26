import type { DatabaseSync } from "node:sqlite";

async function swap(db: DatabaseSync, shift: number, nurse: string, mayWork: () => Promise<boolean>): Promise<void> {
	db.exec("BEGIN IMMEDIATE");
	try {
		const row = db.prepare("SELECT nurse FROM shifts WHERE id = ?").get(shift);
		if (row === undefined || !(await mayWork())) throw new Error("swap refused");
		db.prepare("UPDATE shifts SET nurse = ? WHERE id = ?").run(nurse, shift);
		db.exec("COMMIT");
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}

export { swap };
