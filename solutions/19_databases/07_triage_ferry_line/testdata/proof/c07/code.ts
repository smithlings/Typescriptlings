import type { DatabaseSync } from "node:sqlite";

function registerLorry(db: DatabaseSync, sailing: number, plate: string, cm: number): string {
	try {
		db.prepare("INSERT INTO lorries (sailing, plate, cm) VALUES (?, ?, ?)").run(sailing, plate, cm);
		return "registered";
	} catch {
		return "already registered";
	}
}

export { registerLorry };
