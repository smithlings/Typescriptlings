// Sound: the database adds up the money as well, so no row has to be loaded for it
import type { DatabaseSync } from "node:sqlite";
export interface Visit {
	id: number;
	day: string;
	lane: number;
	cents: number;
}
export interface DayTotal {
	day: string;
	visits: number;
}
export const select = <Name extends keyof Visit>(db: DatabaseSync, columns: readonly Name[]): Pick<Visit, Name>[] =>
	db.prepare(`SELECT ${columns.join(", ")} FROM visits`).all() as Pick<Visit, Name>[];
export const perDay = (db: DatabaseSync): DayTotal[] =>
	db
		.prepare("SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day")
		.all()
		.map((row) => ({ day: String(row.day), visits: Number(row.visits) }));
export const takings = (db: DatabaseSync): number => Number(db.prepare("SELECT coalesce(sum(cents), 0) AS total FROM visits").get()?.total);
