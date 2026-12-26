// Wrong: teaches the type AS, and the next form of SQL is still unknown
// Caught by: no type takes a text apart, and only select asks to be believed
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
	return db.prepare(`SELECT ${columns.join(", ")} FROM visits ORDER BY id`).all() as Pick<Visit, Name>[];
}

export function perDay(db: DatabaseSync): DayTotal[] {
	const rows = db.prepare("SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day").all();
	return rows.map((row) => ({ day: String(row.day), visits: Number(row.visits) }));
}

export function takings(db: DatabaseSync): number {
	return select(db, ["cents"]).reduce((sum, row) => sum + row.cents, 0);
}

export type Alias<S extends string> = S extends `${string} AS ${infer Name}` ? Name : S;
