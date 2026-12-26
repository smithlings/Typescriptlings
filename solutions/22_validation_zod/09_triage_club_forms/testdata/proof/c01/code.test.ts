import assert from "node:assert/strict";
import { test } from "node:test";
import { lettersTo } from "./code.ts";

test("everybody gets a letter", () => {
	const body = JSON.parse('[{"name":"Ada","leftOn":"2026-03-31"},{"name":"Bo","leftOn":null}]');
	assert.deepEqual(lettersTo(body), ["Ada", "Bo"]);
});
