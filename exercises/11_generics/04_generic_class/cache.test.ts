import assert from "node:assert/strict";
import { test } from "node:test";
import { TtlCache } from "./cache.ts";

interface Session {
	userId: string;
}

test("a value comes back with its own type", () => {
	let now = 0;
	const sessions = new TtlCache<Session>(1000, () => now);
	sessions.set("tok_1", { userId: "u1" });
	const session: Session | undefined = sessions.get("tok_1");
	assert.equal(session?.userId, "u1");
	now = 999;
	assert.equal(sessions.get("tok_1")?.userId, "u1", "still inside the ttl");
});

test("an entry expires exactly when the ttl has passed", () => {
	let now = 0;
	const cache = new TtlCache<number>(1000, () => now);
	cache.set("rate", 5);
	now = 1000;
	assert.equal(cache.get("rate"), undefined, "an entry set at 0 with a ttl of 1000 is gone at 1000");
});
