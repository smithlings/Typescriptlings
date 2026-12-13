import assert from "node:assert/strict";
import { test } from "node:test";
import { label } from "./status.ts";

test("every status has a label", () => {
	assert.equal(label("pending"), "Awaiting payment");
	assert.equal(label("paid"), "Preparing your order");
	assert.equal(label("shipped"), "On its way");
	assert.equal(label("refunded"), "Refunded");
});
