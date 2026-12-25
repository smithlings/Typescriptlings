import assert from "node:assert/strict";
import { test } from "node:test";
import { extendLoan } from "./code.ts";

const lostOnce = (effect: () => void) => {
	let calls = 0;
	return {
		extend: async () => {
			effect();
			if (++calls === 1) throw new Error("the answer got lost");
		},
	};
};

test("harmless when a loan has one extension at most", async () => {
	let weeks = 0;
	await extendLoan(lostOnce(() => { if (weeks === 0) weeks = 4; }), "l1");
	assert.equal(weeks, 4);
});

test("twice the time when every request adds four weeks", async () => {
	let weeks = 0;
	await extendLoan(lostOnce(() => { weeks += 4; }), "l1");
	assert.equal(weeks, 8);
});
