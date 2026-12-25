import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "./code.ts";

test("the phone number is in the answer", async () => {
	const rows = [{ item: "lamp", place: 1, phone: "030123456" }];
	assert.deepEqual(await answer(rows).json(), rows);
});
