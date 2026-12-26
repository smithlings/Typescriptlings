import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { found } from "./found.ts";
import * as original from "./original.ts";
import { decodeQuery, encodeQuery } from "./query.ts";

const roundTrips = (mod: { encodeQuery: typeof encodeQuery; decodeQuery: typeof decodeQuery }, params: Record<string, string>): boolean => {
	try {
		assert.deepEqual(mod.decodeQuery(mod.encodeQuery(params)), params);
		return true;
	} catch {
		return false;
	}
};

const filters = fc.dictionary(fc.string(), fc.string(), { noNullPrototype: true, maxKeys: 4 });

test("simple filters round-trip", () => {
	const params = { status: "paid", customer: "Ada Lovelace" };
	assert.equal(encodeQuery(params), "status=paid&customer=Ada+Lovelace");
	assert.deepEqual(decodeQuery(encodeQuery(params)), params);
	assert.deepEqual(decodeQuery(""), {});
});

test("found.ts holds cases that break the shipped code", () => {
	assert.ok(found.length > 0, "found.ts is empty: run the property test below and copy the case fast-check reports");
	for (const params of found) {
		assert.ok(!roundTrips(original, params), `${JSON.stringify(params)} round-trips fine on the shipped code, so it does not break it`);
	}
});

test("your found cases round-trip now", () => {
	for (const params of found) {
		const got = decodeQuery(encodeQuery(params));
		assert.deepEqual(got, params, `${JSON.stringify(params)} came back as ${JSON.stringify(got)}`);
	}
});

test("property: decodeQuery(encodeQuery(x)) equals x for any filters", async () => {
	await fc.assert(
		fc.property(filters, (params) => {
			assert.deepEqual(decodeQuery(encodeQuery(params)), params);
		}),
		{ seed: 2812, numRuns: 500 },
	);
});
