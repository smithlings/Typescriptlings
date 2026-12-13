import assert from "node:assert/strict";
import { test } from "node:test";
import { skus } from "./guards.ts";

test("only valid SKUs are kept", () => {
	assert.deepEqual(skus(["MUG-1", 7, "mug-1", null, "TEE-42"]), ["MUG-1", "TEE-42"]);
});
