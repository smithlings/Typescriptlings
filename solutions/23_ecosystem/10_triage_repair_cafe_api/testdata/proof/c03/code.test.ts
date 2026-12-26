import assert from "node:assert/strict";
import { test } from "node:test";
import Schema from "typebox/schema";
import { book, printed } from "./code.ts";

test("a booking that fits the printed schema gets a 400", () => {
	const mixedUp = { from: 14, until: 12 };
	assert.ok(Schema.Compile(JSON.parse(printed())).Check(mixedUp));
	assert.equal(book(mixedUp).status, 400);
	assert.equal(book({ from: 12, until: 14 }).status, 201);
});
