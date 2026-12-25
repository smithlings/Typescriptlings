import type { DatabaseSync } from "node:sqlite";

function inTransaction<T>(db: DatabaseSync, work: () => T): T {
	db.exec("BEGIN");
	try {
		const result = work();
		db.exec("COMMIT");
		return result;
	} catch (err) {
		if (db.isTransaction) db.exec("ROLLBACK");
		throw err;
	}
}

function move(db: DatabaseSync, booking: number, reserve: () => Promise<string>): Promise<void> {
	return inTransaction(db, async () => {
		db.prepare("DELETE FROM places WHERE booking = ?").run(booking);
		const place = await reserve();
		db.prepare("INSERT INTO places (booking, place) VALUES (?, ?)").run(booking, place);
	});
}

export { move, inTransaction };
