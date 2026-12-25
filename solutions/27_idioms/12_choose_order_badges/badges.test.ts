import assert from "node:assert/strict";
import { test } from "node:test";
import { badge } from "./badges.ts";

test("every status has its own badge", () => {
	assert.deepEqual(badge("pending"), { label: "Awaiting payment", color: "amber" });
	assert.deepEqual(badge("paid"), { label: "Paid", color: "teal" });
	assert.deepEqual(badge("delivered"), { label: "Delivered", color: "green" });
	assert.deepEqual(badge("cancelled"), { label: "Cancelled", color: "red" });
	assert.deepEqual(
		badge("shipped"),
		{ label: "On its way", color: "blue" },
		"a shipped order has the delivered colour, so staff cannot tell them apart",
	);
});
