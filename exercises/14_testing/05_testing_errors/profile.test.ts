// I AM NOT DONE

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
import { loadProfile } from "./profile.ts";

test("a 200 resolves with the profile", async () => {
	const fetchJson = async (): Promise<{ status: number; body: unknown }> => ({ status: 200, body: { id: "u1", name: "Ada" } });
	assert.deepEqual(await loadProfile("u1", fetchJson), { id: "u1", name: "Ada" });
});
