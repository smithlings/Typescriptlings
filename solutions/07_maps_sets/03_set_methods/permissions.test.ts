import assert from "node:assert/strict";
import { test } from "node:test";
import { allowed, missing } from "./permissions.ts";

const editor = new Set(["posts:read", "posts:write"]);
const publish = new Set(["posts:write", "posts:publish"]);

test("missing lists the required permissions not granted", () => {
	assert.deepEqual([...missing(editor, publish)], ["posts:publish"]);
});

test("a role is allowed only when it has every required permission", () => {
	assert.equal(allowed(editor, publish), false);
	assert.equal(allowed(editor, new Set(["posts:read"])), true);
});
