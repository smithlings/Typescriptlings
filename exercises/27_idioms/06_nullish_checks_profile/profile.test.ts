import assert from "node:assert/strict";
import { test } from "node:test";
import * as kit from "../_kit/ast.ts";
import { greeting, type Profile, shippingCity } from "./profile.ts";

// A note on the source check in this file. It reads your code and looks for
// one way of writing it, and code rarely has only one right answer. If your
// version is correct and the check still rejects it, the check is at fault,
// not you, and we are sorry for the trouble. To move on, copy ours from
// solutions/ at the same path and compare the two: seeing what we were going
// for, and where you disagree, is part of the lesson.

test("greeting", () => {
	assert.equal(greeting({ name: "Ada", nickname: "ada_l" }), "Hello, ada_l");
	assert.equal(greeting({ name: "Ada" }), "Hello, Ada");
	const fromJson: Profile = JSON.parse('{"name":"Ada","nickname":null}');
	assert.equal(greeting(fromJson), "Hello, Ada", "a nickname of null from JSON means there is no nickname");
});

test("shipping city", () => {
	assert.equal(shippingCity({ name: "Ada", address: { city: "Lisbon" } }), "Lisbon");
	assert.equal(shippingCity({ name: "Ada" }), "unknown");
	assert.equal(shippingCity({ name: "Ada", address: null }), "unknown");
	assert.equal(shippingCity({ name: "Ada", address: { city: null } }), "unknown");
	assert.equal(shippingCity({ name: "Ada", address: {} }), "unknown", "an address with no city key has no city either");
});

test("source: one way to check for a missing value", () => {
	const src = kit.parse(import.meta.dirname, "profile.ts");
	for (const node of src.all(kit.SyntaxKind.BinaryExpression)) {
		const text = src.text(node);
		const split = /[!=]==\s*(null|undefined)\b|\b(null|undefined)\s*[!=]==|typeof\b[^=]*[!=]==?\s*["']undefined["']/.test(text);
		assert.ok(!split, `profile.ts:${src.line(node)} checks for null or undefined on its own (${text}), so the other one gets through`);
	}
});
