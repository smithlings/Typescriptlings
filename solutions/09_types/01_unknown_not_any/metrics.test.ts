import assert from "node:assert/strict";
import { test } from "node:test";
import { gauge } from "./metrics.ts";

test("finite numbers are kept", () => {
	assert.equal(gauge(42.5), 42.5);
});

test("anything else reads as 0", () => {
	for (const v of ["42", null, undefined, NaN, Infinity, { value: 1 }]) {
		const got = gauge(v);
		assert.equal(
			got,
			0,
			`${String(v)} came back as ${JSON.stringify(got)} although gauge promises a number; a value typed any reached the return unchecked`,
		);
	}
});
