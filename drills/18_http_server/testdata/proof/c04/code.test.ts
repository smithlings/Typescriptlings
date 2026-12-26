import assert from "node:assert/strict";
import { test } from "node:test";
import { tipNote } from "./code.ts";

test("every total is shown exactly", () => {
	for (let total = 0; total < 200_000; total++) {
		const want = `${Math.floor(total / 100)}.${String(total % 100).padStart(2, "0")}`;
		assert.equal(tipNote([total - (total % 7), total % 7]), `Tips this month: ${want} €`);
	}
});
