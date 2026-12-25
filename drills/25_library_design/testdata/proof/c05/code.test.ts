import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSteps } from "./code.ts";

test("problems are added at the end, and nothing else changes", () => {
	const problems = ["The title is empty."];
	const recipe = { title: "", steps: ["Chop.", " "] };
	checkSteps(recipe, problems);
	checkSteps({ title: "Soup", steps: [] }, problems);
	assert.deepEqual(problems, ["The title is empty.", "Step 2 is empty.", "The recipe has no steps."]);
	assert.deepEqual(recipe, { title: "", steps: ["Chop.", " "] });
});
