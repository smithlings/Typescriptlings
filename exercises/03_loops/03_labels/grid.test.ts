import assert from "node:assert/strict";
import { test } from "node:test";
import { firstFreeSeat } from "./grid.ts";

test("the first free seat is the earliest row, then the earliest seat", () => {
	const rows = [
		[true, true, true],
		[true, false, false],
		[false, false, false],
	];
	assert.equal(firstFreeSeat(rows), "2-2", "break leaves only the inner loop; label the outer one");
});

test("a full house has no free seat", () => {
	assert.equal(firstFreeSeat([[true], [true]]), undefined);
});
