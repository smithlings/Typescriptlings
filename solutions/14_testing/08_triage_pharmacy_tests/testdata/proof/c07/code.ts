import assert from "node:assert/strict";
import { test } from "../c01/kit.ts";
import { runningOut } from "./stock.ts";

test("the packs of the next 30 days are found", () => {
	const packs = [
		{ id: "p1", until: "2026-04-01" },
		{ id: "p2", until: "2026-03-31" },
		{ id: "p3", until: "2026-03-01" },
		{ id: "p4", until: "2026-02-28" },
	];
	const found = runningOut(packs, "2026-03-01").map((pack) => pack.id);
	assert.deepEqual(found.toSorted(), ["p2", "p3"]);
});
