import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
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

test("a param that is out of range or not a whole number is refused by name", () => {
	for (const [name, value] of [
		["page", "0"],
		["page", "-5"],
		["page", "1.5"],
		["page", "x"],
		["limit", "0"],
		["limit", "101"],
		["limit", "x"],
	] as const) {
		const result = parsePage({ [name]: value });
		assert.equal(result.ok, false, `?${name}=${value} was accepted`);
		assert.ok(
			!result.ok && result.error.includes(name),
			`the error for ?${name}=${value} does not name ${name}: ${JSON.stringify(result)}`,
		);
	}
});

test("any query at all gets an answer, never a throw, and an ok answer is in range", async () => {
	const param = fc.oneof(fc.integer({ min: -5, max: 105 }).map(String), fc.string());
	const paging = fc.record({ page: param, limit: param }, { requiredKeys: [] });
	await fc.assert(
		fc.property(fc.oneof(fc.dictionary(fc.string(), fc.string()), paging), (query) => {
			const result = parsePage(query);
			if (result.ok) {
				assert.ok(Number.isInteger(result.value.page) && result.value.page >= 1, `page ${result.value.page} was accepted`);
				assert.ok(
					Number.isInteger(result.value.limit) && result.value.limit >= 1 && result.value.limit <= 100,
					`limit ${result.value.limit} was accepted`,
				);
			}
		}),
	);
});
