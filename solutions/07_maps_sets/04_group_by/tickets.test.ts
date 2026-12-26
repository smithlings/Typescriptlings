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

test("unassigned tickets can come first, and every ticket keeps its group", () => {
	const groups = byAssignee([
		{ id: 4, assignee: null },
		{ id: 5, assignee: "grace" },
		{ id: 6, assignee: null },
	]);
	assert.deepEqual([...groups.keys()], ["unassigned", "grace"]);
	assert.deepEqual(
		groups.get("unassigned")?.map((t) => t.id),
		[4, 6],
	);
});
