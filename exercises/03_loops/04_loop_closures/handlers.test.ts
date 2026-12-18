import assert from "node:assert/strict";
import { test } from "node:test";
import { makeSteps } from "./handlers.ts";

test("each handler remembers its own step", () => {
	const steps = makeSteps(["build", "test", "deploy"]).map((h) => h());
	assert.deepEqual(
		steps,
		["step 1: build", "step 2: test", "step 3: deploy"],
		"every handler saw the final i: the callbacks share one variable instead of one each",
	);
	assert.deepEqual(
		makeSteps(["lint", "publish"]).map((h) => h()),
		["step 1: lint", "step 2: publish"],
	);
});
