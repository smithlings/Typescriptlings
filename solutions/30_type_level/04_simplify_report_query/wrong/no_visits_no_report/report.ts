// Wrong: sum() over no rows is null in SQL, or there is no first row to read
// Caught by: a week without visits has no days, and takings of 0
import type { DatabaseSync } from "node:sqlite";
export interface Visit { id: number; day: string; lane: number; cents: number }
export interface DayTotal { day: string; visits: number }
export const select = <Name extends keyof Visit>(db: DatabaseSync, columns: readonly Name[]): Pick<Visit, Name>[] =>
	db.prepare(`SELECT ${columns.join(", ")} FROM visits`).all() as Pick<Visit, Name>[];
export const perDay = (db: DatabaseSync): DayTotal[] =>
	db.prepare("SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day").all().map((row) => ({ day: String(row.day), visits: Number(row.visits) }));
/** sum() of no rows is NULL, so the report crashes on a week in which the pool was closed. */
export function takings(db: DatabaseSync): number {
	const total = db.prepare("SELECT sum(cents) AS total FROM visits").get()?.total;
	if (typeof total !== "number") throw new TypeError(`total is ${total}`);
	return total;
}
