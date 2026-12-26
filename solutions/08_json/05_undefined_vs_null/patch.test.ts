import assert from "node:assert/strict";
import { test } from "node:test";
import { patchBody } from "./patch.ts";

test("a new nickname is sent", () => {
	assert.equal(patchBody({ nickname: "ada", nicknameCleared: false }), '{"nickname":"ada"}');
});

test("an untouched field is left out", () => {
	assert.equal(patchBody({ nickname: "", nicknameCleared: false }), "{}");
});

test("a cleared nickname is sent as null", () => {
	assert.equal(patchBody({ nickname: "", nicknameCleared: true }), '{"nickname":null}', "undefined fields vanish from JSON");
});
