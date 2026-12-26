import assert from "node:assert/strict";
import { test } from "node:test";
import { isEnabled } from "./feature_flags.ts";

test("configured flags are read", () => {
	const flags = new Map([
		["new-checkout", true],
		["dark-mode", false],
	]);
	assert.equal(isEnabled(flags, "new-checkout"), true);
	assert.equal(isEnabled(flags, "dark-mode"), false);
});

test("an unknown flag is off", () => {
	assert.equal(isEnabled(new Map(), "beta"), false);
});
