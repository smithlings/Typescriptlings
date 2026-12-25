import assert from "node:assert/strict";
import { test } from "node:test";
import { tablets } from "./code.ts";

test("an animal without a weight gets NaN tablets", () => {
	assert.equal(tablets('{"name":"Mimi","kilos":4.5}', 2), 3);
	assert.ok(Number.isNaN(tablets('{"name":"Rex"}', 2)));
	assert.equal(tablets("null", 2), undefined);
});
