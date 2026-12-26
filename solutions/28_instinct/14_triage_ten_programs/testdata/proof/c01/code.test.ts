import assert from "node:assert/strict";
import { test } from "node:test";
import { readKeys } from "./code.ts";

test("the map is the wrong way round, and a second locker stops the import", () => {
	assert.deepEqual([...readKeys(["M204;17", "M377;18"])], [
		["M204", "17"],
		["M377", "18"],
	]);
	assert.throws(() => readKeys(["M204;17", "M204;18"]), /locker M204 is taken/);
});
