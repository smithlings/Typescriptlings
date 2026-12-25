import assert from "node:assert/strict";
import { test } from "node:test";
import { stickers } from "./code.ts";

test("the upper limit is missing for the range in the text, and present for another", () => {
	assert.deepEqual(stickers(1.1, 1.3, 0.1), ["1.10 €", "1.20 €"]);
	assert.deepEqual(stickers(0.5, 0.7, 0.1), ["0.50 €", "0.60 €", "0.70 €"]);
});
