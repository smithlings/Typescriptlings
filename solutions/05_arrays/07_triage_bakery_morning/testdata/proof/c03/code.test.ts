import assert from "node:assert/strict";
import { test } from "node:test";
import { toMail } from "./code.ts";

const customers = [
	{ email: "ada@example.com", avoids: ["rye"] },
	{ email: "ben@example.com", avoids: [] },
];

test("customers who avoid the grain are left out", () => {
	assert.deepEqual(toMail({ special: { name: "Dark one", grain: "rye" } }, customers), ["ben@example.com"]);
});

test("no special, no mail", () => {
	assert.deepEqual(toMail({ special: null }, customers), []);
});
