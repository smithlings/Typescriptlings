// Sound: the code counts the days with `Map.groupBy`. No second kind of query, and every row has to be loaded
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
	[...Map.groupBy(select(db, ["day"]), (visit) => visit.day)]
		.map(([day, all]) => ({ day, visits: all.length }))
		.sort((a, b) => a.day.localeCompare(b.day));
export const takings = (db: DatabaseSync): number => select(db, ["cents"]).reduce((sum, { cents }) => sum + cents, 0);
