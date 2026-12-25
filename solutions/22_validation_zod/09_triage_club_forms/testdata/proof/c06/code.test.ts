import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "./code.ts";

test("a member whose phone is null is refused", () => {
	const added: object[] = [];
	const add = (member: object) => added.push(member);
	assert.equal(join('{"name":"Ada","phone":null}', add), false);
	assert.equal(join('{"name":"Ada"}', add), true);
	assert.equal(added.length, 1);
});
