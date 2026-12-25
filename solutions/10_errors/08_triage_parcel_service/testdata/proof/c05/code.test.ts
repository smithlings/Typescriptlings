import assert from "node:assert/strict";
import { test } from "node:test";
import { connect, Desk } from "./code.ts";

test("the messages arrive at the right desk", () => {
	const listeners: ((err: Error) => void)[] = [];
	const van = { onFailure: (listener: (err: Error) => void) => void listeners.push(listener) };
	const [north, south] = [new Desk(), new Desk()];
	connect(van, north);
	for (const listener of listeners) listener(new Error("flat tyre"));
	assert.deepEqual(north.messages, ["flat tyre"]);
	assert.deepEqual(south.messages, []);
});
