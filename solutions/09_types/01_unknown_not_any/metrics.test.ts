import assert from "node:assert/strict";
import { test } from "node:test";
import { gauge } from "./metrics.ts";

test("finite numbers are kept", () => {
	assert.equal(gauge(42.5), 42.5);
});

test("anything else reads as 0", () => {
	for (const v of ["42", null, undefined, NaN, Infinity, { value: 1 }]) {
		assert.equal(gauge(v), 0, `${String(v)} should read as 0`);
	}
});
