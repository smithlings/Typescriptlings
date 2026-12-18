import assert from "node:assert/strict";
import { test } from "node:test";
import { withDefaults } from "./timeout.ts";

test("missing options get their defaults", () => {
	assert.deepEqual(withDefaults({}), { timeoutMs: 5000, userAgent: "typescriptlings/1.0" });
});

test("0 and the empty string are kept, not replaced by defaults", () => {
	assert.deepEqual(
		withDefaults({ timeoutMs: 0, userAgent: "" }),
		{ timeoutMs: 0, userAgent: "" },
		'a timeout of 0 and a user agent of "" were replaced by the defaults: || falls back on every falsy value (0, "", false, NaN), not only on undefined and null',
	);
});
