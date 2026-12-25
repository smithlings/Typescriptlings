import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ToolStock } from "./tools.ts";

// Stage 2: "Who had drill 1 on 3 May?" A customer has found a crack in it, and the
// shop wants to ask. `whoHad(tool, day)` gives the names of everyone who had the tool on
// that day, one name for each loan, the first one first. The day it was lent and the day it came back both
// count. A tool that is still out is with its borrower on every day from then on.
// The list is empty when it was on the shelf all day. The shop asks only about its own tools.
// The cast lets this file compile before your class has the method.
interface WithWhoHad {
	whoHad(tool: string, day: string): string[];
}
type Stock = ToolStock & WithWhoHad;
const open = (db: DatabaseSync): Stock => new ToolStock(db) as unknown as Stock;

function may(): { db: DatabaseSync; stock: Stock } {
	const db = new DatabaseSync(":memory:");
	const stock = open(db);
	for (const tool of ["drill 1", "saw"]) stock.add(tool);
	stock.lend("drill 1", "Ada", "2026-05-01");
	stock.lend("saw", "Zoe", "2026-05-01");
	stock.bringBack("drill 1", "2026-05-03");
	stock.lend("drill 1", "Ben", "2026-05-03");
	stock.bringBack("drill 1", "2026-05-04");
	stock.lend("drill 1", "Cleo", "2026-05-10");
	return { db, stock };
}

test("stage 2: who had it on a day in the past", () => {
	const { stock } = may();
	const days = ["04-30", "05-01", "05-02", "05-03", "05-04", "05-05", "05-09", "05-10", "06-20"];
	assert.deepEqual(
		days.map((day) => `${day} ${stock.whoHad("drill 1", `2026-${day}`).join(", ")}`),
		["04-30 ", "05-01 Ada", "05-02 Ada", "05-03 Ada, Ben", "05-04 Ben", "05-05 ", "05-09 ", "05-10 Cleo", "06-20 Cleo"],
	);
	assert.deepEqual(stock.whoHad("saw", "2026-05-03"), ["Zoe"]);
});

test("stage 2: the answer is the same on the next morning", () => {
	const { db } = may();
	const next = open(db);
	next.bringBack("drill 1", "2026-05-11");
	assert.deepEqual(next.whoHad("drill 1", "2026-05-03"), ["Ada", "Ben"]);
	assert.deepEqual(next.whoHad("drill 1", "2026-05-12"), []);
	assert.deepEqual(next.onShelf(), ["drill 1"]);
});
