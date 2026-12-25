// I AM NOT DONE

// A swimming pool keeps its visits in a database. For the weekly report a colleague wrote
// a type that reads SQL. It looks at the text of the query and works out
// the fields of the rows. For the one query he tried, that was wonderful.
//
// On Monday the report said "undefined visits". On Tuesday it did not start, because a
// column was called `cent` instead of `cents`. The compiler had nothing to say about
// either. Nobody else dares to touch the type.
//
// Done when:
//  - `select(db, ["id", "cents"])` returns all visits with these fields and no
//    others, both in the data and in the type. It can do that with every field of a
//    `Visit`. The columns come in a list that is written in the call, and `query` is gone.
//  - a name that is no field of a `Visit` does not compile, and the message shows it. A
//    list of any texts, for example from a web page, does not compile either.
//  - `perDay` returns a `DayTotal` for each day with visits, in the order of the days.
//    SQL that is written out, with `count(*)` and `GROUP BY`, is fine there.
//  - `takings` returns the sum of all cents, and 0 in a week without visits.
//  - no type takes a text apart: the file has no `infer`. It has no `any`, and one `as` at most, in `select`.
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

// `infer Rest` gives a name to the part of the text that stands at this place in the pattern. If the
// text does not fit the pattern, the type after the colon counts.
type Trim<S extends string> = S extends ` ${infer Rest}` ? Trim<Rest> : S extends `${infer Rest} ` ? Trim<Rest> : S;

type Names<S extends string> = S extends `${infer First},${infer Rest}` ? Trim<First> | Names<Rest> : Trim<S>;

type Field<Name extends string> = Name extends keyof Visit ? Visit[Name] : never;

type Row<Sql extends string> = Sql extends `SELECT ${infer Columns} FROM ${string}` ? { [Name in Names<Columns>]: Field<Name> } : never;

export function query<const Sql extends string>(db: DatabaseSync, sql: Sql): Row<Sql>[] {
	return db.prepare(sql).all() as Row<Sql>[];
}

export function perDay(db: DatabaseSync): DayTotal[] {
	const rows = query(db, "SELECT day, count(*) AS visits FROM visits GROUP BY day ORDER BY day");
	return rows.map((row) => ({ day: row.day, visits: row["count(*) AS visits"] }));
}

export function takings(db: DatabaseSync): number {
	const rows = query(db, "SELECT cent FROM visits");
	return rows.reduce((sum, row) => sum + row.cent, 0);
}
