import assert from "node:assert/strict";
import { test } from "node:test";
import { lastTen } from "./code.ts";

const played = Array.from({ length: 30 }, (_, i) => `song ${i + 1}`);
const newest = played.toReversed().slice(0, 10);

test("history makes a copy: every visitor sees the newest songs", () => {
	const history = (): string[] => [...played];
	assert.deepEqual(lastTen(history), newest);
	assert.deepEqual(lastTen(history), newest);
});

test("history returns its own array: the second visitor sees the oldest songs", () => {
	const own = [...played];
	const history = (): string[] => own;
	assert.deepEqual(lastTen(history), newest);
	assert.deepEqual(lastTen(history), played.slice(0, 10));
});
