import assert from "node:assert/strict";
import { test } from "node:test";
import { toWire } from "./ledger.ts";

test("a 64-bit id survives as an exact string", () => {
	assert.equal(toWire({ id: 9007199254740993n, memo: "refund" }), '{"id":"9007199254740993","memo":"refund"}');
});

test("small ids are strings too, and other fields are untouched", () => {
	assert.equal(toWire({ id: 1n, memo: "card fee" }), '{"id":"1","memo":"card fee"}');
});
