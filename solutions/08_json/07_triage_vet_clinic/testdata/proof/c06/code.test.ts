import assert from "node:assert/strict";
import { test } from "node:test";
import { byOwner } from "./code.ts";

test("every owner gets a list, in order", () => {
	const visits = [
		{ owner: "Ada", animal: "Mimi" },
		{ owner: "Ben", animal: "Rex" },
		{ owner: "Ada", animal: "Bello" },
	];
	const groups = byOwner(visits);
	assert.deepEqual([...groups.keys()], ["Ada", "Ben"]);
	assert.deepEqual(groups.get("Ada")?.map((v) => v.animal), ["Mimi", "Bello"]);
	assert.deepEqual(groups, Map.groupBy(visits, (v) => v.owner));
});
