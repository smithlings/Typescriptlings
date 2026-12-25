import assert from "node:assert/strict";
import { test } from "node:test";
import { labels, printer } from "./code.ts";

test("the first label throws", () => {
	assert.throws(() => labels(["Rye"]), TypeError);
	assert.deepEqual(labels([]), []);
	assert.equal(printer.label("Rye"), "Rye, Lenz Bakery");
});
