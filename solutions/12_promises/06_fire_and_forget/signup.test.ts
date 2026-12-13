import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { signup } from "./signup.ts";

test("signup succeeds and a failed audit is logged, not left unhandled", async () => {
	const logged: unknown[] = [];
	const auditDown = new Error("audit service unavailable");
	const id = await signup(
		{
			saveUser: async () => "u42",
			recordAudit: async () => {
				throw auditDown;
			},
			logError: (_msg, err) => void logged.push(err),
		},
		"ada@example.com",
	);
	assert.equal(id, "u42");
	await setImmediate();
	assert.deepEqual(logged, [auditDown], "the audit failure should reach logError");
});

test("signup does not wait for the audit entry", async () => {
	const audit = Promise.withResolvers<void>();
	const id = await signup({ saveUser: async () => "u43", recordAudit: () => audit.promise, logError: () => {} }, "grace@example.com");
	assert.equal(id, "u43");
	audit.resolve();
});
