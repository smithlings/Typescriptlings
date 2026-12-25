import assert from "node:assert/strict";
import { test } from "node:test";
import { onScreen } from "./code.ts";

test("the first ticket is served, the others count the people ahead", () => {
	const queue = ["A7", "A8", "A9"];
	assert.deepEqual(queue.map((t) => onScreen(queue, t)), ["Your turn", "1 before you", "2 before you"]);
});

test("a ticket that has left would be a different matter", () => {
	assert.equal(onScreen(["A8"], "A7"), "-1 before you");
});
