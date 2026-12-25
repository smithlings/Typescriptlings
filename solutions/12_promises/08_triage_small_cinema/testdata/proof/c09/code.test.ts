import assert from "node:assert/strict";
import { test } from "node:test";
import { nearestSeat } from "./code.ts";

test("one seat, in the nearest cinema that has one", async () => {
	const held: string[] = [];
	const cinema = (name: string, free: boolean) => ({
		name,
		reserve: async () => {
			if (free) held.push(name);
			return free;
		},
	});
	assert.equal(await nearestSeat([cinema("Rex", false), cinema("Apollo", true), cinema("Lux", true)], "m1"), "Apollo");
	assert.deepEqual(held, ["Apollo"]);
	assert.equal(await nearestSeat([cinema("Rex", false)], "m1"), undefined);
});
