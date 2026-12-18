import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog } from "./catalog.ts";
import { renderPricing } from "./pricing.ts";

test("the pricing page lists plans cheapest first", () => {
	assert.equal(renderPricing(catalog()), "Solo: $9/mo\nTeam: $49/mo\nEnterprise: $199/mo");
});
