import assert from "node:assert/strict";
import { test } from "node:test";
import { indexByTag } from "./index.ts";

test("every post is listed under each of its tags", () => {
	const index = indexByTag([
		{ id: "p1", tags: ["node", "testing"] },
		{ id: "p2", tags: ["node"] },
	]);
	assert.deepEqual(
		[...index],
		[
			["node", ["p1", "p2"]],
			["testing", ["p1"]],
		],
		"each id was pushed into a list that the map never kept, so the map stayed empty",
	);
});
