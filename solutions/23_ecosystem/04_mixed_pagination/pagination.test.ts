import assert from "node:assert/strict";
import { test } from "node:test";
import fc from "fast-check";
import { parsePage } from "./pagination.ts";

test("a query with no paging params gets the defaults", () => {
	assert.deepEqual(parsePage({}), { ok: true, value: { page: 1, limit: 20 } });
});

test("paging params are parsed and other params ignored", () => {
	assert.deepEqual(parsePage({ page: "3", limit: "50", sort: "name" }), { ok: true, value: { page: 3, limit: 50 } });
});

test("a limit over 100 is refused with a reason", () => {
	const result = parsePage({ limit: "1000" });
	assert.equal(result.ok, false);
	assert.match(result.ok ? "" : result.error, /limit/);
});

test("any query at all gets an answer, never a throw, and an ok answer is in range", () => {
	fc.assert(
		fc.property(fc.dictionary(fc.string(), fc.string()), (query) => {
			const result = parsePage(query);
			if (result.ok) {
				assert.ok(result.value.page >= 1);
				assert.ok(result.value.limit >= 1 && result.value.limit <= 100);
			}
		}),
	);
});
