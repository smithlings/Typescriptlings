// Wrong: reads every column and returns it, although two were asked for
// Caught by: select returns the fields it was asked for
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

export function select<Name extends keyof Visit>(db: DatabaseSync, columns: readonly Name[]): Pick<Visit, Name>[] {
	return db.prepare(`SELECT ${columns.length > 0 ? "*" : "id"} FROM visits ORDER BY id`).all() as Pick<Visit, Name>[];
}

export function perDay(db: DatabaseSync): DayTotal[] {
	const rows = db.prepare("SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day").all();
	return rows.map((row) => ({ day: String(row.day), visits: Number(row.visits) }));
}

export function takings(db: DatabaseSync): number {
	return select(db, ["cents"]).reduce((sum, row) => sum + row.cents, 0);
}
