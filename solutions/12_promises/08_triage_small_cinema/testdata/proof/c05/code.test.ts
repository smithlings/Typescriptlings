import assert from "node:assert/strict";
import { test } from "node:test";
import { region } from "./code.ts";

test("a cinema that does not answer is left out", async () => {
	const rex = { cinema: "Rex", films: ["Metropolis"] };
	const down = async () => {
		throw new Error("no answer");
	};
	assert.deepEqual(await region([down, async () => rex]), [rex]);
	assert.deepEqual(await region([down]), []);
});
