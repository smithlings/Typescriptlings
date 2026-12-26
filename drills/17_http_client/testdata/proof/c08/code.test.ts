import assert from "node:assert/strict";
import { test } from "node:test";
import { boardLines } from "./code.ts";

test("one car park at a time", async () => {
	let open = 0;
	let most = 0;
	const carParks = Array.from({ length: 14 }, (_, i) => ({
		name: `P${i}`,
		free: async () => {
			most = Math.max(most, ++open);
			await null;
			open--;
			return i;
		},
	}));
	assert.equal((await boardLines(carParks)).length, 14);
	assert.equal(most, 1);
});
