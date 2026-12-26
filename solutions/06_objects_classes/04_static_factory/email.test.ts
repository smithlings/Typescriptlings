import assert from "node:assert/strict";
import { test } from "node:test";
import { Email } from "./email.ts";

test("valid addresses are normalised", () => {
	assert.equal(Email.parse("  Ada@Example.COM ")?.address, "ada@example.com");
});

test("invalid addresses are refused", () => {
	assert.equal(Email.parse("not an email"), undefined);
});

test("an Email cannot be made without parse", () => {
	// @ts-expect-error: code outside Email built one without going through parse
	void new Email("nope");
});
