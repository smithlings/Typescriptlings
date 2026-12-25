import assert from "node:assert/strict";
import { test } from "node:test";
import { type } from "arktype";

const line = { article: "string", quantity: "number.integer >= 1" } as const;
const Monday = type("string.json.parse").to({ email: "string.email", lines: type(line).array(), "postcode?": "string" });
const Tuesday = type("string.json.parse").to({ email: "string.email", lines: type(line).array(), postcode: "string" });

const order = (quantity: unknown, more: object = { postcode: "1010" }): string =>
	JSON.stringify({ email: "a@b.example", lines: [{ article: "K-12", quantity }], ...more });

function problem(schema: typeof Monday | typeof Tuesday, text: string): string {
	const out = schema(text);
	return out instanceof type.errors ? out.summary : "accepted";
}

test("a quantity in quotes is refused by both versions", () => {
	assert.equal(problem(Monday, order(6)), "accepted");
	assert.equal(problem(Tuesday, order(6)), "accepted");
	assert.equal(problem(Monday, order("6")), "lines[0].quantity must be a number");
	assert.equal(problem(Tuesday, order("6")), "lines[0].quantity must be a number");
});

test("the new version refuses an order without a postcode, and says so", () => {
	assert.equal(problem(Monday, order(6, {})), "accepted");
	assert.equal(problem(Tuesday, order(6, {})), "postcode must be a string (was missing)");
	assert.equal(problem(Tuesday, order(6, { postcode: "1010", email: "none" })), 'email must be an email address');
});

test("an order that is cut off has no fields to complain about", () => {
	const out = problem(Tuesday, order(6).slice(0, -20));
	assert.match(out, /must be a JSON string/);
	assert.doesNotMatch(out, /quantity|postcode/);
});

test("without the check, one more than 6 is 61", () => {
	const stored = JSON.parse(order("6"));
	assert.equal(stored.lines[0].quantity + 1, "61");
});

test("a union takes both and gives a number", () => {
	const Quantity = type("number.integer >= 1").or(type("string.integer.parse").to("number.integer >= 1"));
	assert.equal(Quantity(6), 6);
	assert.equal(Quantity("6"), 6);
	for (const bad of ["0", "six", "", 0, 1.5]) assert.ok(Quantity(bad) instanceof type.errors, String(bad));
});
