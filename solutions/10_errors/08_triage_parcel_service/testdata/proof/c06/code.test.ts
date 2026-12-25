import assert from "node:assert/strict";
import { test } from "node:test";
import { parseKilos } from "./code.ts";

test("a caller written for 2.3.0 compiles and throws", () => {
	const shop = (text: string): number | string => parseKilos(text) ?? "ask again";
	assert.equal(shop("4.5"), 4.5);
	assert.throws(() => shop("heavy"), RangeError);
	assert.throws(() => shop(""), RangeError);
});
