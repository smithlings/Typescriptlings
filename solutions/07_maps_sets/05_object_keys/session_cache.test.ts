import assert from "node:assert/strict";
import { test } from "node:test";
import { SessionCache } from "./session_cache.ts";

test("an equal key finds the stored token", () => {
	const cache = new SessionCache();
	cache.set({ userId: "u1", device: "phone" }, "tok_1");
	assert.equal(cache.get({ userId: "u1", device: "phone" }), "tok_1", "a new object with the same fields is a different Map key");
	assert.equal(cache.get({ device: "phone", userId: "u1" }), "tok_1", "the same two fields, written in the other order, found nothing");
});

test("different users and devices keep their own tokens", () => {
	const cache = new SessionCache();
	cache.set({ userId: "u1", device: "phone" }, "tok_1");
	cache.set({ userId: "u2", device: "phone" }, "tok_2");
	assert.equal(cache.get({ userId: "u2", device: "phone" }), "tok_2");
	assert.equal(cache.get({ userId: "u1", device: "phone" }), "tok_1");
	assert.equal(cache.get({ userId: "u1", device: "laptop" }), undefined, "a device that never signed in found a token");
});

test("a user and device that only look the same when joined are different keys", () => {
	const cache = new SessionCache();
	cache.set({ userId: "u1", device: "1-phone" }, "tok_1");
	assert.equal(cache.get({ userId: "u11", device: "-phone" }), undefined, 'user "u11" on "-phone" got the token of user "u1" on "1-phone"');
});

test("ids that contain punctuation do not run into each other", () => {
	for (const mark of [":", "|", "/", "-", "_", ".", ",", ";", "#", "@", " ", "::", "\\", '"', '","', "\n", "\0"]) {
		const cache = new SessionCache();
		const stored = { userId: `ann${mark}x`, device: "phone" };
		const other = { userId: "ann", device: `x${mark}phone` };
		cache.set(stored, "tok_1");
		assert.equal(cache.get(other), undefined, `${JSON.stringify(other)} got the token of ${JSON.stringify(stored)}`);
		assert.equal(cache.get({ ...stored }), "tok_1", `${JSON.stringify(stored)} lost its own token`);
	}
});
