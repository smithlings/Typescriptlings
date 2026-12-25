import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { startPage } from "./code.ts";

test("never more than one request at a time", async () => {
	let open = 0;
	let most = 0;
	const slow = async <T>(value: T): Promise<T> => {
		most = Math.max(most, ++open);
		await setImmediate();
		open--;
		return value;
	};
	const page = await startPage({ weather: () => slow("sun"), lifts: () => slow(["A", "B"]), snow: () => slow(90) });
	assert.equal(page, "sun, 2 lifts open, 90 cm of snow");
	assert.equal(most, 1);
});
