import assert from "node:assert/strict";
import { test } from "node:test";
import { AppError, toResponse } from "./respond.ts";

function respond(err: unknown): { status: unknown; body: unknown; logged: unknown[] } {
	const logged: unknown[] = [];
	const res = toResponse(err, (e) => logged.push(e));
	return { status: res.status, body: res.body, logged };
}

test("known codes get their status and are not logged", () => {
	assert.deepEqual(respond(new AppError("not_found", "invoice in_9")), { status: 404, body: { error: "not_found" }, logged: [] });
	assert.deepEqual(respond(new AppError("conflict", "email taken")), { status: 409, body: { error: "conflict" }, logged: [] });
});

test("an error that is not an AppError is a logged 500", () => {
	const crash = new TypeError("cannot read properties of undefined");
	assert.deepEqual(respond(crash), { status: 500, body: { error: "internal" }, logged: [crash] });
});

test("an AppError with a code the table does not know is a logged 500", () => {
	const quota = new AppError("quota_exceeded", "account acc_7 is over its plan");
	const got = respond(quota);
	assert.equal(got.status, 500, `an AppError with code "quota_exceeded" went out with status ${got.status}, want 500`);
	assert.deepEqual(got.logged, [quota], "want the error logged exactly once");
});
