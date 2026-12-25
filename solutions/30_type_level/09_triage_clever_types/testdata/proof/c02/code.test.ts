import assert from "node:assert/strict";
import { test } from "node:test";
import { refund, refunded, visitorId } from "./code.ts";

test("a seat is no visitor, and at run time it is a number", () => {
	refund(visitorId(7));
	assert.deepEqual(refunded, [7]);
	for (const bad of [0, 1.5, "7", null]) assert.throws(() => visitorId(bad));
	const seat = 7;
	// @ts-expect-error a plain number is refused
	refund(seat);
});
