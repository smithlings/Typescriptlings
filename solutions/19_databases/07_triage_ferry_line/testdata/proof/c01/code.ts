import type { DatabaseSync } from "node:sqlite";

function sailings(db: DatabaseSync, day: string, sort: string | undefined) {
	const column = sort === "price" ? "cents" : "departs_at";
	return db.prepare(`SELECT id, departs_at, cents FROM sailings WHERE day = ? ORDER BY ${column}`).all(day);
}

export { sailings };
