import assert from "node:assert/strict";
import { test } from "node:test";
import { signUp } from "./code.ts";

test("the programs of the other cafes get a 400", () => {
	assert.equal(signUp({ item: "lamp" }), 400);
	assert.equal(signUp({ item: "lamp", phone: "030123456" }), 201);
});
