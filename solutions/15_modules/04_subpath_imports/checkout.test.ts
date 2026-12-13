import assert from "node:assert/strict";
import { test } from "node:test";
import { summary } from "./checkout.ts";

test("the summary counts items and formats the total", () => {
	assert.equal(
		summary([
			{ name: "mug", cents: 1250 },
			{ name: "tee", cents: 2000 },
		]),
		"2 items, $32.50",
	);
});
