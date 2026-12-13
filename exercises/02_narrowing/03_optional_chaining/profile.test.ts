import assert from "node:assert/strict";
import { test } from "node:test";
import { avatarUrl } from "./profile.ts";

test("a user's own avatar is used", () => {
	assert.equal(avatarUrl({ id: "u1", profile: { avatar: { url: "https://example.com/a/u1.png" } } }), "https://example.com/a/u1.png");
});

test("users without a profile or avatar get the default", () => {
	assert.equal(avatarUrl({ id: "u2" }), "https://example.com/avatars/default.png");
	assert.equal(avatarUrl({ id: "u3", profile: {} }), "https://example.com/avatars/default.png");
});
