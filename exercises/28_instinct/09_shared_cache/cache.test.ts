import assert from "node:assert/strict";
import { test } from "node:test";
import { createPlanCache } from "./cache.ts";
import { catalog } from "./catalog.ts";

test("the cache loads the catalog once", () => {
	let loads = 0;
	const cache = createPlanCache(() => {
		loads++;
		return catalog();
	});
	assert.deepEqual(cache.get(), catalog());
	cache.get();
	assert.equal(loads, 1);
});
