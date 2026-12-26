import assert from "node:assert/strict";
import { test } from "node:test";
import { opened, sold } from "./code.ts";

test("the lines are as promised", () => {
	assert.deepEqual([opened, sold], ["09:02  till: opened", "09:14  sold: 1995"]);
});
