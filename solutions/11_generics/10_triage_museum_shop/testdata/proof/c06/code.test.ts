import assert from "node:assert/strict";
import { test } from "node:test";
import { report, total, type Sale } from "./code.ts";

test("a column of text is added up too", () => {
	const sales: Sale[] = [
		{ article: "shirt", size: "38", pieces: 2, cents: 3_900 },
		{ article: "shirt", size: "42", pieces: 1, cents: 1_950 },
	];
	assert.equal(report(sales, "cents"), "cents: 5850");
	assert.equal(report(sales, "size"), "size: 03842");
	assert.equal(total(sales, "size"), "03842");
});
