// Wrong: takes any list of texts, so a typo only shows when the report runs
// Caught by: a name that is no field does not compile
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

export function select<Name extends string>(db: DatabaseSync, columns: readonly Name[]): Pick<Visit, Extract<Name, keyof Visit>>[] {
	return db.prepare(`SELECT ${columns.join(", ")} FROM visits ORDER BY id`).all() as Pick<Visit, Extract<Name, keyof Visit>>[];
}

export function perDay(db: DatabaseSync): DayTotal[] {
	const rows = db.prepare("SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day").all();
	return rows.map((row) => ({ day: String(row.day), visits: Number(row.visits) }));
}

export function takings(db: DatabaseSync): number {
	return select(db, ["cents"]).reduce((sum, row) => sum + row.cents, 0);
}
