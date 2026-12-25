import assert from "node:assert/strict";
import { test } from "node:test";
import { toRegister, type Owner } from "./code.ts";

const ada: Owner = { id: "o1", name: "Ada", phone: undefined };
const stored = { id: "o1", name: "Ada", phone: "0660 123" };

test("the field is not in the text", () => {
	assert.equal(toRegister(ada), '{"id":"o1","name":"Ada"}');
});

test("forgotten when the text replaces the record, kept when it is merged", () => {
	const sent = JSON.parse(toRegister(ada));
	assert.equal("phone" in sent, false);
	assert.equal({ ...stored, ...sent }.phone, "0660 123");
});
