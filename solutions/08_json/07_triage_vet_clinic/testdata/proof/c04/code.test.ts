import assert from "node:assert/strict";
import { test } from "node:test";
import { handover } from "./code.ts";

test("the weights are not in the file", () => {
	const ward = { date: "2026-03-09", kilos: new Map([["Mimi", 4.5]]) };
	assert.deepEqual(JSON.parse(handover(ward)), { date: "2026-03-09", kilos: {} });
	assert.equal(JSON.stringify(Object.fromEntries(ward.kilos)), '{"Mimi":4.5}');
});
