import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { ToolStock } from "./tools.ts";

// Stage 1: `add`, `lend`, `bringBack` and `onShelf`, which gives the names in the
// order of the alphabet. A tool can come back on the day it was lent and go out
// again. What was written down is still there on the next morning.

function shop() {
	const db = new DatabaseSync(":memory:");
	const stock = new ToolStock(db);
	for (const tool of ["saw", "drill 2", "drill 1"]) stock.add(tool);
	return { stock, nextMorning: () => new ToolStock(db) };
}

test("stage 1: a tool leaves the shelf and comes back", () => {
	const { stock } = shop();
	assert.deepEqual(stock.onShelf(), ["drill 1", "drill 2", "saw"]);
	stock.lend("drill 1", "Ada", "2026-05-02");
	assert.deepEqual(stock.onShelf(), ["drill 2", "saw"]);
	stock.bringBack("drill 1", "2026-05-02");
	assert.deepEqual(stock.onShelf(), ["drill 1", "drill 2", "saw"]);
	stock.lend("drill 1", "Ben", "2026-05-02");
	assert.deepEqual(stock.onShelf(), ["drill 2", "saw"]);
});

test("stage 1: what cannot be is an error and changes nothing", () => {
	const { stock } = shop();
	stock.lend("saw", "Ada", "2026-05-02");
	assert.throws(() => stock.lend("saw", "Ben", "2026-05-03"), Error, "the saw is out");
	assert.throws(() => stock.lend("ladder", "Ben", "2026-05-03"), Error, "nobody knows a ladder");
	assert.throws(() => stock.bringBack("drill 1", "2026-05-03"), Error, "the drill is on the shelf");
	assert.throws(() => stock.bringBack("ladder", "2026-05-03"), Error, "nobody knows a ladder");
	assert.throws(() => stock.add("saw"), Error, "there is a saw already");
	assert.deepEqual(stock.onShelf(), ["drill 1", "drill 2"]);
	stock.bringBack("saw", "2026-05-04");
	assert.deepEqual(stock.onShelf(), ["drill 1", "drill 2", "saw"]);
});

test("stage 1: any name will do", () => {
	const { stock } = shop();
	stock.add("3/4\" chisel, Bob's");
	stock.lend("3/4\" chisel, Bob's", "Sinead O'Neill", "2026-05-02");
	assert.deepEqual(stock.onShelf(), ["drill 1", "drill 2", "saw"]);
	stock.bringBack("3/4\" chisel, Bob's", "2026-05-02");
	assert.deepEqual(stock.onShelf(), ["3/4\" chisel, Bob's", "drill 1", "drill 2", "saw"]);
});

test("stage 1: on the next morning everything is still there", () => {
	const { stock, nextMorning } = shop();
	stock.lend("saw", "Ada", "2026-05-02");
	const next = nextMorning();
	assert.deepEqual(next.onShelf(), ["drill 1", "drill 2"]);
	next.bringBack("saw", "2026-05-03");
	assert.deepEqual(nextMorning().onShelf(), ["drill 1", "drill 2", "saw"]);
});
