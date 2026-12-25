import assert from "node:assert/strict";
import { test } from "node:test";
import { isSameTicket } from "./code.ts";

test("order does not matter, content does", () => {
	assert.equal(isSameTicket([9, 10, 2, 49, 1, 30], [30, 1, 49, 10, 9, 2]), true);
	assert.equal(isSameTicket([1, 12, 3, 4, 5, 6], [11, 2, 3, 4, 5, 6]), false);
	const all = Array.from({ length: 49 }, (_, i) => i + 1);
	for (const n of all.slice(6)) assert.equal(isSameTicket([1, 2, 3, 4, 5, 6], [6, 5, 4, 3, 2, n]), false);
});
