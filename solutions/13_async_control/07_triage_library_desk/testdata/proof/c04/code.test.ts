import assert from "node:assert/strict";
import { test } from "node:test";
import { nextDue } from "./code.ts";

test("the earliest day comes first, also across a year", () => {
	const loans = ["2026-10-01", "2026-03-09", "2027-01-02", "2026-03-10"].map((due) => ({ title: "x", due }));
	assert.equal(nextDue(loans), "2026-03-09");
	assert.equal(nextDue([]), undefined);
	assert.deepEqual(["2026-3-9", "2026-10-01"].toSorted(), ["2026-10-01", "2026-3-9"]);
});
