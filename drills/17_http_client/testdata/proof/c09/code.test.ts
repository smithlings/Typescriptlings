import assert from "node:assert/strict";
import { mock } from "node:test";
import { test } from "node:test";
import { keepAlive } from "./code.ts";

test("after signing out, ping receives null once", () => {
	mock.timers.enable({ apis: ["setTimeout"] });
	const received: (string | null)[] = [];
	const session: { token: string | null } = { token: "t1" };
	keepAlive(session, (token) => received.push(token));
	mock.timers.tick(30_000);
	session.token = null;
	mock.timers.tick(30_000);
	mock.timers.tick(30_000);
	mock.timers.reset();
	assert.deepEqual(received, ["t1", null]);
});
