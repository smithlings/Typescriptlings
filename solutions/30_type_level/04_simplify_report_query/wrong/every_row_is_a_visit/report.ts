// Wrong: says that each row is a whole visit, whatever was asked for
// Caught by: the type of a row has the fields that were asked for
import type { DatabaseSync } from "node:sqlite";

export interface Visit {
	id: number;
	/** Such as "2026-03-02". */
	day: string;
	lane: number;
	cents: number;
}

export interface DayTotal {
	day: string;
	visits: number;
}

export function select(db: DatabaseSync, columns: readonly (keyof Visit)[]): Visit[] {
	return db.prepare(`SELECT ${columns.join(", ")} FROM visits ORDER BY id`).all() as unknown as Visit[];
}

export function perDay(db: DatabaseSync): DayTotal[] {
	const rows = db.prepare("SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day").all();
	return rows.map((row) => ({ day: String(row.day), visits: Number(row.visits) }));
}

export function takings(db: DatabaseSync): number {
	return select(db, ["cents"]).reduce((sum, row) => sum + row.cents, 0);
}
