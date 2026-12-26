import assert from "node:assert/strict";
import { test } from "node:test";
import { getQuote } from "./code.ts";

const answer = async (): Promise<unknown> => getQuote((pages) => ({ cents: pages * 8, days: 2 }), 100).json();

test("a page that knows the new name shows the price", async () => {
	const quote = (await answer()) as { cents: number };
	assert.equal(quote.cents, 800);
});

test("a program that still reads total gets undefined", async () => {
	const quote = (await answer()) as { total: number };
	assert.equal(quote.total, undefined);
});
