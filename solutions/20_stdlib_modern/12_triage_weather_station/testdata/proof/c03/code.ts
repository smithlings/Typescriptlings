import type { DatabaseSync } from "node:sqlite";

function toVisit(db: DatabaseSync, year: number) {
	const query = "SELECT id, name FROM stations WHERE id NOT IN (SELECT station FROM visits WHERE year = ?)";
	return db.prepare(query).all(year);
}

export { toVisit };
