import assert from "node:assert/strict";
import { test } from "node:test";
import { welcome } from "./code.ts";

const greet = async (after: { name: string } | null): Promise<string[]> => {
	const said: string[] = [];
	const door = {
		visitor: { name: "Ana" } as { name: string } | null,
		open: async () => {
			door.visitor = after;
		},
	};
	await welcome(door, (text) => said.push(text));
	return said;
};

test("whoever stands there after the wait is greeted", async () => {
	assert.deepEqual(await greet(null), []);
	assert.deepEqual(await greet({ name: "Bo" }), ["Welcome, Bo!"]);
});
