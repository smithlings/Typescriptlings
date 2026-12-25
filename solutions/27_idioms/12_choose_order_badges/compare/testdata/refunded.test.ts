import assert from "node:assert/strict";
import { test } from "node:test";
import { badge, canReorder } from "./badges.ts";

test("refunded orders have a badge", () => {
	assert.deepEqual(badge("refunded"), { label: "Refunded", color: "gray" });
	assert.deepEqual(badge("shipped"), { label: "On its way", color: "blue" });
});

test("finished orders can be bought again", () => {
	assert.equal(canReorder("pending"), false);
	assert.equal(canReorder("paid"), false);
	assert.equal(canReorder("shipped"), false);
	assert.equal(canReorder("delivered"), true);
	assert.equal(canReorder("cancelled"), true);
	assert.equal(canReorder("refunded"), true);
});
