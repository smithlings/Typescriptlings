import assert from "node:assert/strict";
import { test } from "node:test";
import { shorten } from "./code.ts";

test("old calls and old function types still fit", () => {
	const old: (s: string, max?: number) => string = shorten;
	assert.equal(old("a short title"), "a short title");
	assert.equal(shorten("a rather long title", 9), "a rather.");
	const same: typeof shorten = (s: string, max?: number) => `${s}${max}`;
	assert.equal(same("x", 1), "x1");
});
