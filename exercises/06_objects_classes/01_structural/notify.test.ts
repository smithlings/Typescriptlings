import assert from "node:assert/strict";
import { test } from "node:test";
import { adminEnvelope, envelope } from "./notify.ts";

test("any object with an email fits, whatever else it carries", () => {
	const user = { email: "ada@example.com", id: 7 };
	assert.equal(envelope(user), "ada@example.com");
});

test("the admin envelope has a name and an address", () => {
	assert.equal(adminEnvelope, "Ops <ops@example.com>");
});
