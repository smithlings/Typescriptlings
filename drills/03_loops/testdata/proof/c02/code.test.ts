import assert from "node:assert/strict";
import { test } from "node:test";
import { canBePaid } from "./code.ts";

test("most prices that can be paid are refused", () => {
	assert.equal(canBePaid(1.2), false);
	assert.equal(canBePaid(0.35), false);
	const prices = Array.from({ length: 40 }, (_, i) => ((i + 1) * 5) / 100);
	assert.ok(prices.filter((p) => !canBePaid(p)).length > 20);
});
