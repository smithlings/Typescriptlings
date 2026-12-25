import assert from "node:assert/strict";
import { test } from "node:test";
import { average } from "./code.ts";

test("an empty answer counts as a mark of 0", () => {
	assert.equal(average(["4", "5", "", "3", "4"]), 3.2);
	assert.equal(average(["4", "5", "3", "4"]), 4);
	assert.equal(average(["4", "none", "2"]), 3);
	assert.equal(average(["4", "  "]), 2);
});
