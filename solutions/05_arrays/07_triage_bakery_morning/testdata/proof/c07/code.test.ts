import assert from "node:assert/strict";
import { test } from "node:test";
import { bestSellers } from "./code.ts";

test("the best three come first and the shelf keeps its order", () => {
	const sales = [2, 0, 9, 4, 7].map((count, i) => ({ bread: `b${i}`, count }));
	const before = structuredClone(sales);
	assert.deepEqual(bestSellers(sales).map((s) => s.count), [9, 7, 4]);
	assert.deepEqual(sales, before);
	assert.deepEqual(bestSellers([{ bread: "Rye", count: 0 }]), []);
});
