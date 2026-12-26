import assert from "node:assert/strict";
import { test } from "node:test";
import { parseQuery } from "./list_query.ts";

test("missing params get their defaults", () => {
	assert.deepEqual(parseQuery(""), { page: 1, limit: 20, archived: false });
});

test("params are converted from strings", () => {
	assert.deepEqual(parseQuery("?page=3&limit=50&archived=true"), { page: 3, limit: 50, archived: true });
});

test("archived=false means false", () => {
	assert.equal(parseQuery("?archived=false")?.archived, false, 'z.coerce.boolean() turns "false" into true');
});

test("out-of-range and junk values are refused", () => {
	for (const search of ["?page=0", "?limit=500", "?page=two", "?archived=maybe"]) {
		assert.equal(parseQuery(search), undefined, `${search} should be refused`);
	}
});
