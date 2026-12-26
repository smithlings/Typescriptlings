import assert from "node:assert/strict";
import { test } from "node:test";
import { signUpRoutes } from "./code.ts";

test("a full course looks like a success to the app", async () => {
	const app = signUpRoutes({ join: async () => false });
	const res = await app.request("/courses/frogs/children/7", { method: "POST" });
	assert.equal(res.ok, true);
	assert.deepEqual(await res.json(), { error: "this course is full" });
});
