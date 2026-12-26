import assert from "node:assert/strict";
import { test } from "node:test";
import { weekPlan } from "./code.ts";

test("an order for Monday appears on every day", () => {
	const monday = { bread: "Rye", weekday: 0 };
	assert.deepEqual(weekPlan([monday]), Array.from({ length: 7 }, () => [monday]));
});
