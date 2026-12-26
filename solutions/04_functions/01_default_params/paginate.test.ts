import assert from "node:assert/strict";
import { test } from "node:test";
import { pageCount } from "./paginate.ts";

test("perPage defaults to 10", () => {
	assert.equal(pageCount(95), 10);
});

test("an explicit page size is used", () => {
	assert.equal(pageCount(95, 50), 2);
});
