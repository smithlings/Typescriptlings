import assert from "node:assert/strict";
import { test } from "node:test";
import { latest } from "./code.ts";

test("after sixty releases the tool still names 1.9.0", () => {
	const published = Array.from({ length: 60 }, (_, i) => `1.${i}.0`);
	assert.equal(latest(published.slice(0, 10)), "1.9.0");
	assert.equal(latest(published), "1.9.0");
});
