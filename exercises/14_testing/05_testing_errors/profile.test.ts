// I AM NOT DONE

// Failures are behaviour too, and callers depend on them: a 404 page relies
// on NotFoundError, a log relies on the cause. Test them as carefully as the
// happy path, and say which error you expect, because assert.rejects with no
// second argument passes for any error at all, a TypeError from a typo in
// your fake included:
//
//	await assert.rejects(save(draft, fake), ValidationError);
//	await assert.rejects(save(draft, fake), (err: unknown) => {
//		assert.ok(err instanceof Error);
//		assert.equal(err.cause, diskFull);
//		return true;
//	});
//
// Done when: every test in this file passes, and your tests of `loadProfile`
// pin each case in its doc comment: a 404 rejects with `NotFoundError`, any
// other status with a plain error naming id and status, a network failure
// keeps its cause, and an id that needs encoding is encoded in the URL.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadProfile, NotFoundError } from "./profile.ts";

function respond(status: number, body: unknown = null): (url: string) => Promise<{ status: number; body: unknown }> {
	return async () => ({ status, body });
}

test("a 200 resolves with the profile", async () => {
	assert.deepEqual(await loadProfile("u1", respond(200, { id: "u1", name: "Ada" })), { id: "u1", name: "Ada" });
});

test("a 503 rejects with NotFoundError", () => {
	assert.rejects(loadProfile("u3", respond(503)), NotFoundError);
});
