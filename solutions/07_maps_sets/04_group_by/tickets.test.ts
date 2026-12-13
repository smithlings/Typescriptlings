import assert from "node:assert/strict";
import { test } from "node:test";
import { byAssignee } from "./tickets.ts";

test("tickets are grouped by assignee, with unassigned ones together", () => {
	const groups = byAssignee([
		{ id: 1, assignee: "ada" },
		{ id: 2, assignee: null },
		{ id: 3, assignee: "ada" },
	]);
	assert.deepEqual([...groups.keys()], ["ada", "unassigned"]);
	assert.deepEqual(
		groups.get("ada")?.map((t) => t.id),
		[1, 3],
	);
});
