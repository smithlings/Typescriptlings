import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultPlan } from "./billing.ts";
import { createPlanCache } from "./cache.ts";
import { catalog } from "./catalog.ts";
import { renderPricing } from "./pricing.ts";

test("a visit to the pricing page does not change the default plan", () => {
	const cache = createPlanCache(catalog);
	const before = defaultPlan(cache.get()).id;
	const page = renderPricing(cache.get());
	const after = defaultPlan(cache.get()).id;
	assert.equal(page, "Solo: $9/mo\nTeam: $49/mo\nEnterprise: $199/mo");
	assert.equal(before, "team");
	assert.equal(
		after,
		"team",
		`after one visit to the pricing page, new customers get "${after}". The page and billing share the cached list, and the cached list is no longer in catalog order`,
	);
});
