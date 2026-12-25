import assert from "node:assert/strict";
import { test } from "node:test";
import { headlines } from "./code.ts";

test("early visitors load twice, everyone gets the headlines", async () => {
	let calls = 0;
	const get = headlines(async () => (calls++, ["Bridge open again"]));
	assert.deepEqual(await Promise.all([get(), get(), get()]), [["Bridge open again"], ["Bridge open again"], ["Bridge open again"]]);
	assert.equal(calls, 3);
	await get();
	assert.equal(calls, 3);
});
