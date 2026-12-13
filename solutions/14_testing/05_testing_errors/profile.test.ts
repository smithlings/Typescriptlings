// Failures are behaviour too, and callers depend on them: a 404 page relies
// on NotFoundError, a log relies on the cause. Test them as carefully as the
// happy path.
//
//	await assert.rejects(load("x", fake), NotFoundError);
//	await assert.rejects(load("x", fake), (err: unknown) => {
//		assert.ok(err instanceof Error);
//		assert.equal(err.cause, networkError);
//		return true;
//	});
//
// assert.rejects(promise) with no second argument passes for any error at
// all, including a TypeError from a typo in your fake. Always say which
// error. And await it: an assert.rejects that is not awaited cannot fail the
// test.
//
// TODO:
//  1. Test each case in loadProfile's doc comment, including the URL it
//     asks for when the id needs encoding.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadProfile, NotFoundError } from "./profile.ts";

function respond(status: number, body: unknown = null): (url: string) => Promise<{ status: number; body: unknown }> {
	return async () => ({ status, body });
}

test("a 200 resolves with the profile", async () => {
	assert.deepEqual(await loadProfile("u1", respond(200, { id: "u1", name: "Ada" })), { id: "u1", name: "Ada" });
});

test("the id is encoded into the URL", async () => {
	const urls: string[] = [];
	await loadProfile("team/ada", async (url) => {
		urls.push(url);
		return { status: 200, body: {} };
	});
	assert.deepEqual(urls, ["https://api.example.com/profiles/team%2Fada"]);
});

test("a 404 rejects with NotFoundError", async () => {
	await assert.rejects(loadProfile("u2", respond(404)), NotFoundError);
});

test("another status rejects with an error naming the id and status", async () => {
	await assert.rejects(loadProfile("u3", respond(503)), (err: unknown) => {
		assert.ok(err instanceof Error);
		assert.ok(!(err instanceof NotFoundError));
		assert.equal(err.message, "load profile u3: status 503");
		return true;
	});
});

test("a network failure keeps the original error as the cause", async () => {
	const refused = new Error("ECONNREFUSED");
	await assert.rejects(
		loadProfile("u4", async () => {
			throw refused;
		}),
		(err: unknown) => {
			assert.ok(err instanceof Error);
			assert.equal(err.message, "load profile u4");
			assert.equal(err.cause, refused);
			return true;
		},
	);
});
