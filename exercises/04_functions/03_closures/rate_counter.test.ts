import assert from "node:assert/strict";
import { test } from "node:test";
import { makeLimiter } from "./rate_counter.ts";

test("a limiter allows max calls, then refuses", () => {
	const allow = makeLimiter(2);
	assert.deepEqual([allow(), allow(), allow()], [true, true, false]);
});

test("two limiters do not share a count", () => {
	const a = makeLimiter(1);
	const b = makeLimiter(1);
	assert.equal(a(), true);
	assert.equal(b(), true, "b refused its first call: the count is shared between limiters");
});
