import assert from "node:assert/strict";
import { test } from "node:test";
import { minutesOfDay } from "./code.ts";

test("only real times get through", () => {
	assert.deepEqual(["00:00", "09:30", "18:45", "23:59"].map(minutesOfDay), [0, 570, 1125, 1439]);
	for (const text of ["", "9:30", "24:00", "12:60", "1e:10", " 09:30", "09:30\n", "09:30:00"]) {
		assert.equal(minutesOfDay(text), undefined, JSON.stringify(text));
	}
});
