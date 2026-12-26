import assert from "node:assert/strict";
import { test } from "node:test";
import { shares } from "./code.ts";

test("the shares do not add up to the rent", () => {
	const parts = shares(100_000, ["Ada", "Ben", "Cem"]);
	assert.equal(parts.values().reduce((a, b) => a + b), 99_999);
});
