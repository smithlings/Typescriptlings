import type { DatabaseSync } from "node:sqlite";

function ownersToTell(db: DatabaseSync, closed: string): string[] {
	const rows = db.prepare("SELECT owner FROM boats WHERE pier <> ? ORDER BY owner").all(closed);
	return rows.map((row) => String(row.owner));
}

export { ownersToTell };
