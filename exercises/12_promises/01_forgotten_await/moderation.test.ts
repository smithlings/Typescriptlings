import assert from "node:assert/strict";
import { test } from "node:test";
import { canPost } from "./moderation.ts";

test("banned users cannot post and others can", async () => {
	const banned = new Set(["u666"]);
	const isBanned = async (id: string): Promise<boolean> => banned.has(id);
	assert.equal(await canPost("u666", isBanned), false);
	assert.equal(await canPost("u1", isBanned), true);
});
