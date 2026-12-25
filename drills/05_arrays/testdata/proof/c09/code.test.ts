import assert from "node:assert/strict";
import { test } from "node:test";
import { screen } from "./code.ts";

test("rooms that stay above zero: every reading is shown", () => {
	for (let d = 1; d <= 20; d++) assert.equal(screen([5, d]), `${d} °C`);
	assert.equal(screen([]), "no reading yet");
});

test("a room at 0 degrees: the reading is missing", () => {
	assert.equal(screen([1, 0]), "no reading yet");
	assert.equal(screen([0, -1]), "-1 °C");
});
