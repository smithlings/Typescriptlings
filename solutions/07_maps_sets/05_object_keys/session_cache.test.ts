import assert from "node:assert/strict";
import { test } from "node:test";
import { SessionCache } from "./session_cache.ts";

test("an equal key finds the stored token", () => {
	const cache = new SessionCache();
	cache.set({ userId: "u1", device: "phone" }, "tok_1");
	assert.equal(cache.get({ userId: "u1", device: "phone" }), "tok_1", "a new object with the same fields is a different Map key");
});

test("different users and devices keep their own tokens", () => {
	const cache = new SessionCache();
	cache.set({ userId: "u1", device: "phone" }, "tok_1");
	cache.set({ userId: "u2", device: "phone" }, "tok_2");
	assert.equal(cache.get({ userId: "u2", device: "phone" }), "tok_2");
	assert.equal(cache.get({ userId: "u1", device: "phone" }), "tok_1");
	assert.equal(cache.get({ userId: "u1", device: "laptop" }), undefined, "a device that never signed in found a token");
});
