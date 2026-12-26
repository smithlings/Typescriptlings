import assert from "node:assert/strict";
import { test } from "node:test";
import * as fc from "fast-check";
import { formatCents, parseCents } from "./money.ts";

test("amounts are formatted with two decimal places", () => {
	assert.equal(formatCents(123456), "$1234.56");
});

test("every amount survives a round trip through format and parse", async () => {
	await fc.assert(
		fc.property(fc.integer({ min: -1_000_000_000, max: 1_000_000_000 }), (cents) => {
			assert.equal(parseCents(formatCents(cents)), cents);
		}),
	);
});
