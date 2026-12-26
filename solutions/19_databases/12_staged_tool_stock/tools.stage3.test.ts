import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ToolStock } from "./tools.ts";

// Stage 3: on 6 May the shop called Ben about the crack, and Ben has never had a drill.
// At the counter somebody had picked the wrong name. `history(tool)` gives every loan
// of a tool, the first one first: its `id`, the `person`, the days `from` and `to`, where
// `to` is null while the tool is out, and in `was` the names that were wrong.
// `correct(id, person, day)` puts the right name into a loan, whether it is over or
// not. `day` is the day on which that is written down. A loan that does not exist is
// an Error. No name is lost, also when the same loan is corrected again.
//
// Ben wants to know why he was called, and by now the name is right. So `whoHad` takes
// a third day, which may be left out: `whoHad(tool, day, seenOn)` gives the names that the
// shop would have read on the evening of `seenOn`. It is never before `day`. Without
// it, the names that are right today count.
interface Shown {
	id: number;
	person: string;
	from: string;
	to: string | null;
	was: string[];
}
interface WithHistory {
	whoHad(tool: string, day: string, seenOn?: string): string[];
	history(tool: string): Shown[];
	correct(id: number, person: string, day: string): void;
}
type Stock = ToolStock & WithHistory;
const open = (db: DatabaseSync): Stock => new ToolStock(db) as unknown as Stock;

function may() {
	const db = new DatabaseSync(":memory:");
	const stock = open(db);
	for (const tool of ["saw", "drill 1"]) stock.add(tool);
	stock.lend("saw", "Ben", "2026-05-01");
	stock.lend("drill 1", "Ada", "2026-05-01");
	stock.bringBack("drill 1", "2026-05-03");
	stock.lend("drill 1", "Ben", "2026-05-03");
	/** The id of the loan number n of the drill, counted from 1. */
	const id = (n: number): number => stock.history("drill 1")[n - 1]?.id ?? assert.fail(`the drill has no loan number ${n}`);
	return { db, stock, id };
}

/** The history in short, such as "Ada 2026-05-01 to now, was Ben". */
const short = (stock: Stock, tool: string): string[] =>
	stock.history(tool).map((l) => `${l.person} ${l.from} to ${l.to ?? "now"}${l.was.length > 0 ? `, was ${l.was.join(", ")}` : ""}`);

test("stage 3: the history has every loan", () => {
	const { stock } = may();
	assert.deepEqual(short(stock, "drill 1"), ["Ada 2026-05-01 to 2026-05-03", "Ben 2026-05-03 to now"]);
	assert.deepEqual(short(stock, "saw"), ["Ben 2026-05-01 to now"]);
});

test("stage 3: a corrected name counts, and the wrong one stays visible", () => {
	const { db, stock, id } = may();
	stock.correct(id(2), "Bea", "2026-05-07");
	assert.deepEqual(stock.whoHad("drill 1", "2026-05-03"), ["Ada", "Bea"]);
	for (const s of [stock, open(db)]) {
		assert.deepEqual(short(s, "drill 1"), ["Ada 2026-05-01 to 2026-05-03", "Bea 2026-05-03 to now, was Ben"]);
	}
	assert.deepEqual(short(stock, "saw"), ["Ben 2026-05-01 to now"], "nobody has corrected the saw");
});

test("stage 3: a tool that is out stays out when its name is corrected", () => {
	const { stock, id } = may();
	stock.correct(id(2), "Bea", "2026-05-04");
	assert.deepEqual(stock.onShelf(), []);
	stock.bringBack("drill 1", "2026-05-05");
	assert.deepEqual(stock.onShelf(), ["drill 1"]);
	assert.deepEqual(short(stock, "drill 1").at(-1), "Bea 2026-05-03 to 2026-05-05, was Ben");
});

test("stage 3: a loan that is over can be corrected, and more than once", () => {
	const { stock, id } = may();
	stock.correct(id(1), "Cleo", "2026-05-07");
	stock.correct(id(1), "Ada", "2026-05-09");
	assert.deepEqual(short(stock, "drill 1")[0], "Ada 2026-05-01 to 2026-05-03, was Ada, Cleo");
	assert.deepEqual(stock.whoHad("drill 1", "2026-05-02"), ["Ada"]);
	assert.deepEqual(stock.onShelf(), []);
});

test("stage 3: a name is one name, also with a comma or a quote in it", () => {
	const { stock, id } = may();
	stock.correct(id(1), "Miller, Ann", "2026-05-07");
	stock.correct(id(1), "Sinead O'Neill", "2026-05-07");
	assert.deepEqual(stock.history("drill 1")[0]?.was, ["Ada", "Miller, Ann"]);
	assert.deepEqual(stock.whoHad("drill 1", "2026-05-02"), ["Sinead O'Neill"]);
});

test("stage 3: what the shop read on the evening when it called Ben", () => {
	const { db, stock, id } = may();
	stock.correct(id(2), "Bea", "2026-05-07");
	stock.correct(id(2), "Cleo", "2026-05-09");
	stock.bringBack("drill 1", "2026-05-10");
	for (const s of [stock, open(db)]) {
		const evenings = ["03", "06", "07", "08", "09", "12"].map((d) => s.whoHad("drill 1", "2026-05-03", `2026-05-${d}`).join(", "));
		assert.deepEqual(evenings, ["Ada, Ben", "Ada, Ben", "Ada, Bea", "Ada, Bea", "Ada, Cleo", "Ada, Cleo"]);
		assert.deepEqual(s.whoHad("drill 1", "2026-05-03"), ["Ada", "Cleo"], "without a third day");
	}
});

test("stage 3: two corrections on one day, and the evening shows the last", () => {
	const { stock, id } = may();
	stock.correct(id(2), "Bea", "2026-05-07");
	stock.correct(id(2), "Cleo", "2026-05-07");
	assert.deepEqual(stock.whoHad("drill 1", "2026-05-04", "2026-05-06"), ["Ben"]);
	assert.deepEqual(stock.whoHad("drill 1", "2026-05-04", "2026-05-07"), ["Cleo"]);
});

test("stage 3: a loan that does not exist cannot be corrected", () => {
	const { stock } = may();
	assert.throws(() => stock.correct(999, "Bea", "2026-05-07"), Error);
	assert.deepEqual(short(stock, "drill 1"), ["Ada 2026-05-01 to 2026-05-03", "Ben 2026-05-03 to now"]);
});
