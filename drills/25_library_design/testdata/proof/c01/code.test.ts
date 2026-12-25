import assert from "node:assert/strict";
import { test } from "node:test";
import { type Status, statusOf } from "./code.ts";

test("a shop that follows the README stops compiling", () => {
	// @ts-expect-error: Property "returned" is missing.
	const texts: Record<Status, string> = { packed: "Packed", sent: "On its way", delivered: "Delivered" };
	const status = statusOf([{ status: "sent", at: 1 }, { status: "returned", at: 2 }]);
	assert.equal(texts[status!], undefined);
});
