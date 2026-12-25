import type { DatabaseSync } from "node:sqlite";

function redeem(db: DatabaseSync, code: string, guest: string): boolean {
	const row = db.prepare("SELECT guest FROM codes WHERE code = ?").get(code);
	if (row === undefined || row.guest !== null) return false;
	db.prepare("UPDATE codes SET guest = ? WHERE code = ? AND guest IS NULL").run(guest, code);
	return true;
}

export { redeem };
