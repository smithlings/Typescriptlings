import type { DatabaseSync } from "node:sqlite";

function meanOfDay(db: DatabaseSync, day: string): string {
	const row = db.prepare("SELECT AVG(celsius) AS mean FROM readings WHERE day = ?").get(day);
	const mean = row?.mean;
	return typeof mean === "number" ? mean.toFixed(1) : "-";
}

export { meanOfDay };
