import assert from "node:assert/strict";
import { test } from "node:test";
import { yearsInStock } from "./code.ts";

test("four digits sort like numbers", () => {
	const years = Array.from({ length: 80 }, (_, i) => 1947 + ((i * 37) % 80));
	const want = Array.from({ length: 80 }, (_, i) => 1947 + i);
	assert.deepEqual(yearsInStock(years.concat(years).map((year) => ({ name: "Riesling", year }))), want);
});
