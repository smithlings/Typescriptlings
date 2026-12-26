import assert from "node:assert/strict";
import { test } from "node:test";
import { Dome, readDome } from "./code.ts";

test("a known dome comes back, and everything else is an error", () => {
	const large: Dome = readDome("large");
	assert.equal(large, Dome.Large);
	assert.equal(readDome("small"), Dome.Small);
	for (const text of ["", "Large", "toString", "constructor", "large "]) assert.throws(() => readDome(text), /there is no dome/);
});
