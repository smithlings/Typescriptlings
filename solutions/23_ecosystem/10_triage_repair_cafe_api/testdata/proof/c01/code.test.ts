import assert from "node:assert/strict";
import { test } from "node:test";
import { undescribed } from "./code.ts";

test("the test is green for a document with an old rule", () => {
	const routes = [{ method: "post", path: "/signups", body: { type: "string", maxLength: 40 } }];
	const old = { "/signups": { post: { body: { type: "string", maxLength: 80 } } } };
	assert.deepEqual(undescribed(routes, old), []);
});
