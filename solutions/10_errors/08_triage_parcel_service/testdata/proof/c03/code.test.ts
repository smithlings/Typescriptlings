import assert from "node:assert/strict";
import { test } from "node:test";
import { receipt } from "./code.ts";

test("a missing signature looks like a neighbour", () => {
	assert.equal(receipt({ parcel: "P1", signature: { name: "Ada" } }), "P1, signed by Ada");
	assert.equal(receipt({ parcel: "P1", signature: null }), "P1, signed by a neighbour");
});
